import uuid
from django.db import transaction
from django.db.models import Count, F, Sum
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import Address, User
from catalog.models import Category, Product, ProductVariant
from .models import Coupon, Order, OrderItem, StoreSetting
from .serializers import (
    CheckoutInputSerializer,
    CouponSerializer,
    OrderSerializer,
    StoreSettingSerializer,
)


def calculate_shipping(after_discount_subtotal: int) -> tuple[int, int]:
    cfg = StoreSetting.get_settings()
    if after_discount_subtotal <= 0 or after_discount_subtotal >= cfg.free_shipping_threshold:
        return 0, 0
    return cfg.shipping_flat_cost, cfg.free_shipping_threshold - after_discount_subtotal


class ShippingPolicyView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        cfg = StoreSetting.get_settings()
        return Response(StoreSettingSerializer(cfg).data)


class ValidateCouponView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        code = (request.data.get('code') or '').strip().upper()
        subtotal = int(request.data.get('subtotal') or 0)
        discount_amount = 0
        message = ''
        valid = True

        if code:
            coupon = Coupon.objects.filter(code=code).first()
            if not coupon:
                valid = False
                message = 'کد تخفیف یافت نشد.'
            else:
                ok, err = coupon.is_valid_for(subtotal)
                if not ok:
                    valid = False
                    message = err
                else:
                    discount_amount = coupon.calculate_discount(subtotal)
                    message = f'کد تخفیف {coupon.discount_percent}٪ با موفقیت اعمال شد.'

        after_discount = max(0, subtotal - discount_amount)
        shipping_cost, free_remaining = calculate_shipping(after_discount)
        return Response({
            'valid': valid,
            'code': code,
            'discount_amount': discount_amount,
            'shipping_cost': shipping_cost,
            'free_shipping_remaining': free_remaining,
            'total_amount': after_discount + shipping_cost,
            'message': message,
        })


class CheckoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = CheckoutInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        address = None
        if data.get('address_id'):
            address = get_object_or_404(Address, pk=data['address_id'], user=request.user)

        recipient_name = (data.get('recipient_name') or (address.recipient_name if address else request.user.full_name) or '').strip()
        recipient_phone = (data.get('recipient_phone') or (address.phone if address else request.user.phone) or '').strip()
        province = (data.get('province') or (address.province if address else '') or '').strip()
        city = (data.get('city') or (address.city if address else '') or '').strip()
        postal_address = (data.get('postal_address') or (address.postal_address if address else '') or '').strip()
        postal_code = (data.get('postal_code') or (address.postal_code if address else '') or '').strip()

        if not (recipient_name and recipient_phone and province and city and postal_address):
            return Response(
                {'detail': 'اطلاعات گیرنده و آدرس ارسال کامل نیست.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        with transaction.atomic():
            subtotal = 0
            line_records = []
            for entry in data['items']:
                variant = (
                    ProductVariant.objects.select_for_update()
                    .select_related('product')
                    .filter(pk=entry['variant_id'], product__is_active=True)
                    .first()
                )
                if not variant:
                    return Response(
                        {'detail': f'تنوع کالای انتخاب‌شده یافت نشد (شناسه {entry["variant_id"]}).'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                qty = entry['quantity']
                if variant.stock < qty:
                    return Response(
                        {'detail': f'موجودی «{variant.product.title} ({variant.title})» کافی نیست (موجودی: {variant.stock}).'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                unit_price = variant.effective_price
                line_total = unit_price * qty
                subtotal += line_total
                primary_img = variant.product.images.filter(is_primary=True).first() or variant.product.images.first()
                line_records.append((variant, qty, unit_price, line_total, primary_img.image_url if primary_img else ''))

            discount_amount = 0
            coupon_code = (data.get('coupon_code') or '').strip().upper()
            if coupon_code:
                coupon = Coupon.objects.filter(code=coupon_code).first()
                if not coupon:
                    return Response({'detail': 'کد تخفیف نامعتبر است.'}, status=status.HTTP_400_BAD_REQUEST)
                ok, err = coupon.is_valid_for(subtotal)
                if not ok:
                    return Response({'detail': err}, status=status.HTTP_400_BAD_REQUEST)
                discount_amount = coupon.calculate_discount(subtotal)

            after_discount = max(0, subtotal - discount_amount)
            shipping_cost, _ = calculate_shipping(after_discount)
            total_amount = after_discount + shipping_cost

            order_number = f'MHV-{uuid.uuid4().hex[:8].upper()}'
            order = Order.objects.create(
                order_number=order_number,
                user=request.user,
                recipient_name=recipient_name,
                recipient_phone=recipient_phone,
                province=province,
                city=city,
                postal_address=postal_address,
                postal_code=postal_code,
                subtotal=subtotal,
                discount_amount=discount_amount,
                coupon_code=coupon_code if discount_amount > 0 else '',
                shipping_cost=shipping_cost,
                total_amount=total_amount,
                status='pending_payment',
            )

            for variant, qty, unit_price, line_total, image_url in line_records:
                OrderItem.objects.create(
                    order=order,
                    product=variant.product,
                    variant=variant,
                    product_title=variant.product.title,
                    variant_title=variant.title,
                    image_url=image_url,
                    unit_price=unit_price,
                    quantity=qty,
                    line_total=line_total,
                )
                ProductVariant.objects.filter(pk=variant.pk).update(stock=F('stock') - qty)
                Product.objects.filter(pk=variant.product_id).update(sales_count=F('sales_count') + qty)

        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class MockPayView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, order_number: str):
        order = get_object_or_404(Order, order_number=order_number, user=request.user)
        if order.status != 'pending_payment':
            return Response(OrderSerializer(order).data)

        success = request.data.get('success', True)
        if success:
            order.status = 'paid'
            order.payment_ref = f'MOCK-{uuid.uuid4().hex[:10].upper()}'
            order.paid_at = timezone.now()
            order.save(update_fields=['status', 'payment_ref', 'paid_at'])
            return Response({
                'message': 'پرداخت آزمایشی با موفقیت انجام شد.',
                'order': OrderSerializer(order).data,
            })

        return Response({'detail': 'پرداخت آزمایشی ناموفق بود. می‌توانید مجدداً تلاش کنید.'}, status=status.HTTP_400_BAD_REQUEST)


class MyOrdersListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderSerializer

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related('items')


class MyOrderDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderSerializer
    lookup_field = 'order_number'

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related('items')


class AdminDashboardStatsView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        paid_orders = Order.objects.exclude(status__in=['pending_payment', 'cancelled'])
        total_revenue = int(paid_orders.aggregate(s=Sum('total_amount'))['s'] or 0)
        orders_count = Order.objects.count()
        pending_count = Order.objects.filter(status__in=['pending_payment', 'paid', 'processing']).count()
        users_count = User.objects.count()
        products_count = Product.objects.count()
        low_stock_count = ProductVariant.objects.filter(stock__lte=5).count()

        recent_orders = Order.objects.select_related('user').prefetch_related('items')[:8]
        status_breakdown = list(
            Order.objects.values('status').annotate(count=Count('id')).order_by('-count')
        )
        top_products = list(
            Product.objects.order_by('-sales_count').values('id', 'title', 'slug', 'sales_count')[:6]
        )
        categories_summary = list(
            Category.objects.filter(parent__isnull=True)
            .annotate(
                products_total=(
                    Count('products', distinct=True)
                    + Count('children__products', distinct=True)
                    + Count('children__children__products', distinct=True)
                )
            )
            .values('id', 'name', 'products_total')
        )

        return Response({
            'kpis': {
                'total_revenue': total_revenue,
                'orders_count': orders_count,
                'pending_orders_count': pending_count,
                'users_count': users_count,
                'products_count': products_count,
                'low_stock_count': low_stock_count,
            },
            'recent_orders': OrderSerializer(recent_orders, many=True).data,
            'status_breakdown': status_breakdown,
            'top_products': top_products,
            'categories_summary': categories_summary,
        })


class AdminOrderViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAdminUser]
    serializer_class = OrderSerializer
    queryset = Order.objects.all().select_related('user').prefetch_related('items')
    http_method_names = ['get', 'patch', 'head', 'options']
    search_fields = ['order_number', 'recipient_name', 'recipient_phone', 'user__phone']
    filterset_fields = ['status']


class AdminCouponViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAdminUser]
    serializer_class = CouponSerializer
    queryset = Coupon.objects.all().order_by('-id')
    pagination_class = None


class AdminStoreSettingView(generics.RetrieveUpdateAPIView):
    permission_classes = [permissions.IsAdminUser]
    serializer_class = StoreSettingSerializer

    def get_object(self):
        return StoreSetting.get_settings()
