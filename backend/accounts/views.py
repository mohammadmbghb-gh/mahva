import random
from django.conf import settings
from django.utils import timezone
from rest_framework import generics, permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Address, OTPCode, User
from .serializers import (
    AddressSerializer,
    AdminUserSerializer,
    OTPRequestSerializer,
    OTPVerifySerializer,
    PasswordLoginSerializer,
    SkinTypeChoicesMixin,
    UserProfileSerializer,
)


def _issue_tokens(user: User) -> dict:
    refresh = RefreshToken.for_user(user)
    return {
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'user': UserProfileSerializer(user).data,
    }


class OTPRequestView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = OTPRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        phone = serializer.validated_data['phone']
        code = f'{random.randint(100000, 999999)}'
        OTPCode.objects.create(phone=phone, code=code)
        print(f'[MAHVA MOCK SMS] OTP for {phone}: {code}', flush=True)
        payload = {
            'message': 'کد تایید (شبیه‌سازی‌شده) ارسال شد.',
            'phone': phone,
            'expires_in_seconds': 180,
        }
        if settings.DEBUG:
            payload['debug_code'] = code
        return Response(payload, status=status.HTTP_200_OK)


class OTPVerifyView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = OTPVerifySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        phone = serializer.validated_data['phone'].strip()
        code = serializer.validated_data['code'].strip()
        full_name = serializer.validated_data.get('full_name', '').strip()

        otp = OTPCode.objects.filter(phone=phone, code=code, is_used=False).first()
        if not otp or not otp.is_valid():
            return Response({'detail': 'کد تایید نامعتبر یا منقضی شده است.'}, status=status.HTTP_400_BAD_REQUEST)

        otp.is_used = True
        otp.save(update_fields=['is_used'])

        user, created = User.objects.get_or_create(phone=phone, defaults={'full_name': full_name})
        if not created and full_name and not user.full_name:
            user.full_name = full_name
            user.save(update_fields=['full_name'])

        return Response(_issue_tokens(user), status=status.HTTP_200_OK)


class PasswordLoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = PasswordLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        return Response(_issue_tokens(user), status=status.HTTP_200_OK)


class MeView(generics.RetrieveUpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserProfileSerializer

    def get_object(self):
        return self.request.user


class SkinTypeChoicesView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response(SkinTypeChoicesMixin.choices())


class AddressViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = AddressSerializer
    pagination_class = None

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        is_first = not Address.objects.filter(user=self.request.user).exists()
        serializer.save(user=self.request.user, is_default=serializer.validated_data.get('is_default', is_first) or is_first)


class AdminUserViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAdminUser]
    serializer_class = AdminUserSerializer
    queryset = User.objects.all()
    search_fields = ['phone', 'full_name', 'email']
    filterset_fields = ['skin_type', 'is_staff', 'is_active']
