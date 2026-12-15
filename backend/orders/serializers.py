from rest_framework import serializers
from .models import Coupon, Order, OrderItem, StoreSetting


class StoreSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = StoreSetting
        fields = ['free_shipping_threshold', 'shipping_flat_cost']


class CouponSerializer(serializers.ModelSerializer):
    class Meta:
        model = Coupon
        fields = ['id', 'code', 'discount_percent', 'max_discount', 'min_order_amount', 'is_active', 'expires_at']


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = [
            'id', 'product', 'variant', 'product_title', 'variant_title',
            'image_url', 'unit_price', 'quantity', 'line_total',
        ]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    user_phone = serializers.CharField(source='user.phone', read_only=True)
    user_name = serializers.CharField(source='user.full_name', read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'user', 'user_phone', 'user_name',
            'recipient_name', 'recipient_phone', 'province', 'city',
            'postal_address', 'postal_code',
            'subtotal', 'discount_amount', 'coupon_code', 'shipping_cost', 'total_amount',
            'status', 'status_display', 'payment_ref', 'paid_at', 'created_at', 'items',
        ]
        read_only_fields = ['id', 'order_number', 'user', 'subtotal', 'discount_amount', 'shipping_cost', 'total_amount', 'payment_ref', 'paid_at', 'created_at']


class CheckoutItemInputSerializer(serializers.Serializer):
    variant_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1, max_value=50)


class CheckoutInputSerializer(serializers.Serializer):
    items = CheckoutItemInputSerializer(many=True)
    address_id = serializers.IntegerField(required=False, allow_null=True)
    recipient_name = serializers.CharField(max_length=120, required=False, allow_blank=True)
    recipient_phone = serializers.CharField(max_length=15, required=False, allow_blank=True)
    province = serializers.CharField(max_length=80, required=False, allow_blank=True)
    city = serializers.CharField(max_length=80, required=False, allow_blank=True)
    postal_address = serializers.CharField(required=False, allow_blank=True)
    postal_code = serializers.CharField(max_length=15, required=False, allow_blank=True)
    coupon_code = serializers.CharField(max_length=40, required=False, allow_blank=True)

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError('سبد خرید نمی‌تواند خالی باشد.')
        return value
