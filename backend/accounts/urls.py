from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import (
    AddressViewSet,
    ChangePasswordView,
    MeView,
    OTPRequestView,
    OTPVerifyView,
    PasswordLoginView,
    SkinTypeChoicesView,
)

router = DefaultRouter()
router.register('addresses', AddressViewSet, basename='address')

urlpatterns = [
    path('otp/request/', OTPRequestView.as_view(), name='otp-request'),
    path('otp/verify/', OTPVerifyView.as_view(), name='otp-verify'),
    path('login/', PasswordLoginView.as_view(), name='password-login'),
    path('change-password/', ChangePasswordView.as_view(), name='change-password'),
    path('me/', MeView.as_view(), name='me'),
    path('skin-types/', SkinTypeChoicesView.as_view(), name='skin-type-choices'),
    path('', include(router.urls)),
]
