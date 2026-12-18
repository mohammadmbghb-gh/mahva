from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Category(models.Model):
    name = models.CharField(max_length=120)
    slug = models.SlugField(max_length=140, unique=True, allow_unicode=True)
    parent = models.ForeignKey(
        'self',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='children',
    )
    icon = models.CharField(max_length=60, blank=True)
    image_url = models.CharField(max_length=400, blank=True)
    is_featured = models.BooleanField(default=False)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['sort_order', 'id']
        verbose_name = 'دسته‌بندی'
        verbose_name_plural = 'دسته‌بندی‌ها'

    def __str__(self) -> str:
        return self.name


class Brand(models.Model):
    name = models.CharField(max_length=120)
    slug = models.SlugField(max_length=140, unique=True, allow_unicode=True)
    country = models.CharField(max_length=80, blank=True)
    logo_url = models.CharField(max_length=400, blank=True)
    is_featured = models.BooleanField(default=True)

    class Meta:
        ordering = ['name']

    def __str__(self) -> str:
        return self.name


class SkinTypeTag(models.Model):
    code = models.CharField(max_length=30, unique=True)
    name = models.CharField(max_length=80)
    slug = models.SlugField(max_length=80, unique=True)

    class Meta:
        ordering = ['id']

    def __str__(self) -> str:
        return self.name


class SkinConcern(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(max_length=120, unique=True, allow_unicode=True)

    class Meta:
        ordering = ['id']

    def __str__(self) -> str:
        return self.name


class Product(models.Model):
    TEXTURE_CHOICES = [
        ('serum', 'سرم'),
        ('cream', 'کرم'),
        ('gel', 'ژل'),
        ('fluid', 'فلوئید'),
        ('foam', 'فوم'),
        ('lotion', 'لوسیون'),
        ('liquid', 'مایع'),
        ('powder', 'پودر / جامد'),
        ('balm', 'بالم'),
        ('tool', 'ابزار'),
    ]

    title = models.CharField(max_length=220)
    slug = models.SlugField(max_length=240, unique=True, allow_unicode=True)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='products')
    brand = models.ForeignKey(Brand, on_delete=models.PROTECT, related_name='products')
    short_description = models.CharField(max_length=320, blank=True)
    description = models.TextField(blank=True)
    ingredients = models.TextField(blank=True, verbose_name='ترکیبات مؤثر')
    how_to_use = models.TextField(blank=True, verbose_name='نحوه مصرف')
    expiry_date = models.CharField(max_length=60, blank=True, verbose_name='تاریخ انقضا')
    texture = models.CharField(max_length=20, choices=TEXTURE_CHOICES, default='cream')
    skin_types = models.ManyToManyField(SkinTypeTag, blank=True, related_name='products')
    concerns = models.ManyToManyField(SkinConcern, blank=True, related_name='products')
    is_featured = models.BooleanField(default=False)
    is_special_offer = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    sales_count = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self) -> str:
        return self.title


class ProductVariant(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='variants')
    title = models.CharField(max_length=120)
    color_name = models.CharField(max_length=80, blank=True)
    color_hex = models.CharField(max_length=16, blank=True)
    volume = models.CharField(max_length=40, blank=True)
    sku = models.CharField(max_length=64, unique=True)
    price = models.PositiveBigIntegerField()
    discount_price = models.PositiveBigIntegerField(null=True, blank=True)
    stock = models.PositiveIntegerField(default=0)
    is_default = models.BooleanField(default=False)

    class Meta:
        ordering = ['-is_default', 'id']

    @property
    def effective_price(self) -> int:
        if self.discount_price and self.discount_price < self.price:
            return self.discount_price
        return self.price

    @property
    def discount_percent(self) -> int:
        if self.discount_price and 0 < self.discount_price < self.price:
            return round(((self.price - self.discount_price) / self.price) * 100)
        return 0

    def __str__(self) -> str:
        return f'{self.product.title} - {self.title}'


class ProductImage(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='images')
    image_url = models.CharField(max_length=400)
    alt_text = models.CharField(max_length=200, blank=True)
    is_primary = models.BooleanField(default=False)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['-is_primary', 'sort_order', 'id']


class WishlistItem(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='wishlist_items')
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='wishlisted_by')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'product')
        ordering = ['-created_at']


class Review(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reviews')
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='reviews')
    rating = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    skin_type = models.CharField(max_length=30, blank=True)
    comment = models.TextField()
    is_approved = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
