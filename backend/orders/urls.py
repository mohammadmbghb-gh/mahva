from django.urls import path
from .views import (
    CheckoutView,
    MockPayView,
    MyOrderDetailView,
    MyOrdersListView,
    ShippingPolicyView,
    ValidateCouponView,
)

urlpatterns = [
    path('shipping-policy/', ShippingPolicyView.as_view(), name='shipping-policy'),
    path('validate-coupon/', ValidateCouponView.as_view(), name='validate-coupon'),
    path('checkout/', CheckoutView.as_view(), name='checkout'),
    path('my-orders/', MyOrdersListView.as_view(), name='my-orders'),
    path('my-orders/<str:order_number>/', MyOrderDetailView.as_view(), name='my-order-detail'),
    path('<str:order_number>/mock-pay/', MockPayView.as_view(), name='mock-pay'),
]
