from datetime import timedelta
from django.contrib.auth.base_user import AbstractBaseUser, BaseUserManager
from django.contrib.auth.models import PermissionsMixin
from django.db import models
from django.utils import timezone


class SkinTypeChoice(models.TextChoices):
    UNKNOWN = 'unknown', 'نامشخص'
    OILY = 'oily', 'پوست چرب'
    DRY = 'dry', 'پوست خشک'
    COMBINATION = 'combination', 'پوست مختلط'
    NORMAL = 'normal', 'پوست نرمال'
    SENSITIVE = 'sensitive', 'پوست حساس'


class UserManager(BaseUserManager):
    """Custom manager using Iranian mobile phone as primary identifier."""

    def create_user(self, phone: str, password: str | None = None, email: str | None = None, **extra_fields):
        if not phone:
            raise ValueError('شماره موبایل الزامی است.')
        email_val = self.normalize_email(email) if email else None
        user = self.model(phone=phone.strip(), email=email_val, **extra_fields)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_superuser(self, phone: str, password: str, email: str | None = None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        return self.create_user(phone=phone, password=password, email=email, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    phone = models.CharField(max_length=15, unique=True, verbose_name='شماره موبایل')
    email = models.EmailField(unique=True, null=True, blank=True, verbose_name='ایمیل')
    full_name = models.CharField(max_length=150, blank=True, verbose_name='نام و نام خانوادگی')
    skin_type = models.CharField(
        max_length=20,
        choices=SkinTypeChoice.choices,
        default=SkinTypeChoice.UNKNOWN,
        verbose_name='نوع پوست',
    )
    is_staff = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    date_joined = models.DateTimeField(default=timezone.now)

    objects = UserManager()

    USERNAME_FIELD = 'phone'
    REQUIRED_FIELDS = []

    class Meta:
        ordering = ['-date_joined']
        verbose_name = 'کاربر'
        verbose_name_plural = 'کاربران'

    def __str__(self) -> str:
        return self.full_name or self.phone


class OTPCode(models.Model):
    phone = models.CharField(max_length=15, db_index=True)
    code = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    is_used = models.BooleanField(default=False)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.expires_at:
            self.expires_at = timezone.now() + timedelta(minutes=3)
        super().save(*args, **kwargs)

    def is_valid(self) -> bool:
        return not self.is_used and timezone.now() <= self.expires_at


class Address(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='addresses')
    title = models.CharField(max_length=60, default='منزل')
    recipient_name = models.CharField(max_length=120)
    phone = models.CharField(max_length=15)
    province = models.CharField(max_length=80)
    city = models.CharField(max_length=80)
    postal_address = models.TextField()
    postal_code = models.CharField(max_length=15, blank=True)
    is_default = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-is_default', '-created_at']

    def save(self, *args, **kwargs):
        if self.is_default:
            Address.objects.filter(user=self.user, is_default=True).exclude(pk=self.pk).update(is_default=False)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f'{self.title} - {self.city}'
