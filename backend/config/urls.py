from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework.routers import DefaultRouter

from accounts.views import AdminUserViewSet
from catalog.views import (
    AdminBrandViewSet,
    AdminCategoryViewSet,
    AdminProductViewSet,
    AdminReviewViewSet,
)
from orders.views import AdminCouponViewSet, AdminDashboardStatsView, AdminOrderViewSet, AdminStoreSettingView

admin_router = DefaultRouter()
admin_router.register('users', AdminUserViewSet, basename='admin-users')
admin_router.register('categories', AdminCategoryViewSet, basename='admin-categories')
admin_router.register('brands', AdminBrandViewSet, basename='admin-brands')
admin_router.register('products', AdminProductViewSet, basename='admin-products')
admin_router.register('reviews', AdminReviewViewSet, basename='admin-reviews')
admin_router.register('orders', AdminOrderViewSet, basename='admin-orders')
admin_router.register('coupons', AdminCouponViewSet, basename='admin-coupons')

urlpatterns = [
    path('django-admin/', admin.site.urls),
    path('api/accounts/', include('accounts.urls')),
    path('api/catalog/', include('catalog.urls')),
    path('api/orders/', include('orders.urls')),
    path('api/admin/dashboard/', AdminDashboardStatsView.as_view(), name='admin-dashboard-stats'),
    path('api/admin/store-settings/', AdminStoreSettingView.as_view(), name='admin-store-settings'),
    path('api/admin/', include(admin_router.urls)),
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
