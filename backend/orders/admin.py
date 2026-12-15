from django.contrib import admin
from .models import Coupon, Order, OrderItem, StoreSetting


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('order_number', 'user', 'total_amount', 'shipping_cost', 'status', 'created_at')
    list_filter = ('status',)
    search_fields = ('order_number', 'recipient_name', 'recipient_phone')
    inlines = [OrderItemInline]


admin.site.register(Coupon)
admin.site.register(StoreSetting)
