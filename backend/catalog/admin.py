from django.contrib import admin
from .models import (
    Brand,
    Category,
    Product,
    ProductImage,
    ProductVariant,
    Review,
    SkinConcern,
    SkinTypeTag,
    WishlistItem,
)


class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 1


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'brand', 'is_special_offer', 'is_active', 'sales_count')
    list_filter = ('category', 'brand', 'is_active', 'is_special_offer')
    search_fields = ('title', 'slug')
    inlines = [ProductVariantInline, ProductImageInline]


admin.site.register(Category)
admin.site.register(Brand)
admin.site.register(SkinTypeTag)
admin.site.register(SkinConcern)
admin.site.register(WishlistItem)
admin.site.register(Review)
