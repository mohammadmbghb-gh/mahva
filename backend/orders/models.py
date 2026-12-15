from django.conf import settings
from django.db import models
from django.utils import timezone


class StoreSetting(models.Model):
    free_shipping_threshold = models.PositiveBigIntegerField(default=3_000_000)
    shipping_flat_cost = models.PositiveBigIntegerField(default=65_000)

    @classmethod
    def get_settings(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj


class Coupon(models.Model):
    code = models.CharField(max_length=40, unique=True)
    discount_percent = models.PositiveSmallIntegerField()
    max_discount = models.PositiveBigIntegerField(null=True, blank=True)
    min_order_amount = models.PositiveBigIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    expires_at = models.DateTimeField(null=True, blank=True)

    def save(self, *args, **kwargs):
        self.code = self.code.strip().upper()
        super().save(*args, **kwargs)

    def is_valid_for(self, subtotal: int) -> tuple[bool, str]:
        if not self.is_active:
            return False, 'کد تخفیف غیرفعال است.'
        if self.expires_at and timezone.now() > self.expires_at:
            return False, 'مهلت استفاده از این کد تخفیف تمام شده است.'
        if subtotal < self.min_order_amount:
            return False, f'حداقل مبلغ سفارش برای این کد {self.min_order_amount:,} تومان است.'
        return True, ''

    def calculate_discount(self, subtotal: int) -> int:
        amount = (subtotal * self.discount_percent) // 100
        if self.max_discount:
            amount = min(amount, self.max_discount)
        return min(amount, subtotal)


class Order(models.Model):
    STATUS_CHOICES = [
        ('pending_payment', 'در انتظار پرداخت'),
        ('paid', 'پرداخت‌شده'),
        ('processing', 'در حال آماده‌سازی'),
        ('shipped', 'ارسال‌شده'),
        ('delivered', 'تحویل داده‌شده'),
        ('cancelled', 'لغوشده'),
    ]

    order_number = models.CharField(max_length=24, unique=True)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name='orders')
    recipient_name = models.CharField(max_length=120)
    recipient_phone = models.CharField(max_length=15)
    province = models.CharField(max_length=80)
    city = models.CharField(max_length=80)
    postal_address = models.TextField()
    postal_code = models.CharField(max_length=15, blank=True)

    subtotal = models.PositiveBigIntegerField()
    discount_amount = models.PositiveBigIntegerField(default=0)
    coupon_code = models.CharField(max_length=40, blank=True)
    shipping_cost = models.PositiveBigIntegerField(default=0)
    total_amount = models.PositiveBigIntegerField()

    status = models.CharField(max_length=24, choices=STATUS_CHOICES, default='pending_payment')
    payment_ref = models.CharField(max_length=64, blank=True)
    paid_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self) -> str:
        return self.order_number


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey('catalog.Product', on_delete=models.SET_NULL, null=True)
    variant = models.ForeignKey('catalog.ProductVariant', on_delete=models.SET_NULL, null=True)
    product_title = models.CharField(max_length=220)
    variant_title = models.CharField(max_length=120)
    image_url = models.CharField(max_length=400, blank=True)
    unit_price = models.PositiveBigIntegerField()
    quantity = models.PositiveIntegerField()
    line_total = models.PositiveBigIntegerField()
