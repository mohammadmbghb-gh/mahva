from django.contrib.auth import authenticate
from django.db.models import Sum
from rest_framework import serializers
from .models import Address, SkinTypeChoice, User


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = [
            'id', 'title', 'recipient_name', 'phone',
            'province', 'city', 'postal_address', 'postal_code', 'is_default', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']


class UserProfileSerializer(serializers.ModelSerializer):
    skin_type_display = serializers.CharField(source='get_skin_type_display', read_only=True)
    orders_count = serializers.SerializerMethodField()
    wishlist_count = serializers.SerializerMethodField()
    addresses_count = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'phone', 'email', 'full_name', 'skin_type', 'skin_type_display',
            'is_staff', 'is_superuser', 'is_active', 'date_joined',
            'orders_count', 'wishlist_count', 'addresses_count',
        ]
        read_only_fields = ['id', 'phone', 'is_staff', 'is_superuser', 'is_active', 'date_joined']

    def get_orders_count(self, obj) -> int:
        return obj.orders.count()

    def get_wishlist_count(self, obj) -> int:
        return obj.wishlist_items.count()

    def get_addresses_count(self, obj) -> int:
        return obj.addresses.count()


class OTPRequestSerializer(serializers.Serializer):
    phone = serializers.CharField(max_length=15)

    def validate_phone(self, value: str) -> str:
        cleaned = value.strip()
        if not cleaned.startswith('09') or len(cleaned) != 11 or not cleaned.isdigit():
            raise serializers.ValidationError('شماره موبایل باید ۱۱ رقم و با 09 شروع شود.')
        return cleaned


class OTPVerifySerializer(serializers.Serializer):
    phone = serializers.CharField(max_length=15)
    code = serializers.CharField(max_length=6)
    full_name = serializers.CharField(max_length=150, required=False, allow_blank=True)


class PasswordLoginSerializer(serializers.Serializer):
    identifier = serializers.CharField(required=False, allow_blank=True)
    email = serializers.CharField(required=False, allow_blank=True)
    phone = serializers.CharField(required=False, allow_blank=True)
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        raw_id = (attrs.get('identifier') or attrs.get('email') or attrs.get('phone') or '').strip()
        password = attrs.get('password') or ''
        if not raw_id:
            raise serializers.ValidationError({'identifier': 'شماره موبایل یا ایمیل الزامی است.'})

        user = None
        if '@' in raw_id:
            matched = User.objects.filter(email__iexact=raw_id).first()
            if matched:
                user = authenticate(username=matched.phone, password=password)
        else:
            user = authenticate(username=raw_id, password=password)

        if not user:
            raise serializers.ValidationError('نام کاربری یا رمز عبور نادرست است.')
        if not user.is_active:
            raise serializers.ValidationError('این حساب کاربری غیرفعال است.')
        attrs['user'] = user
        return attrs


class AdminUserSerializer(serializers.ModelSerializer):
    skin_type_display = serializers.CharField(source='get_skin_type_display', read_only=True)
    orders_count = serializers.SerializerMethodField()
    total_spent = serializers.SerializerMethodField()
    password = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = [
            'id', 'phone', 'email', 'full_name', 'skin_type', 'skin_type_display',
            'is_staff', 'is_superuser', 'is_active', 'date_joined',
            'orders_count', 'total_spent', 'password',
        ]
        read_only_fields = ['id', 'date_joined', 'is_superuser']

    def get_orders_count(self, obj) -> int:
        return obj.orders.count()

    def get_total_spent(self, obj) -> int:
        agg = obj.orders.exclude(status='cancelled').exclude(status='pending_payment').aggregate(s=Sum('total_amount'))
        return int(agg['s'] or 0)

    def create(self, validated_data):
        password = validated_data.pop('password', None)
        return User.objects.create_user(password=password or None, **validated_data)

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        for attr, val in validated_data.items():
            setattr(instance, attr, val)
        if password:
            instance.set_password(password)
        instance.save()
        return instance


class SkinTypeChoicesMixin:
    @staticmethod
    def choices():
        return [{'value': k, 'label': v} for k, v in SkinTypeChoice.choices]
