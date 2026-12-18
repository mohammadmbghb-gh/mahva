from django.db import transaction
from django.db.models import Avg
from rest_framework import serializers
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


class CategoryChildSerializer(serializers.ModelSerializer):
    products_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'icon', 'image_url', 'is_featured', 'sort_order', 'products_count']

    def get_products_count(self, obj) -> int:
        return obj.products.filter(is_active=True).count()


class CategorySerializer(serializers.ModelSerializer):
    children = serializers.SerializerMethodField()
    products_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = [
            'id', 'name', 'slug', 'parent', 'icon', 'image_url',
            'is_featured', 'sort_order', 'products_count', 'children',
        ]

    def get_children(self, obj):
        qs = obj.children.all().order_by('sort_order', 'id')
        return CategorySerializer(qs, many=True).data

    def get_products_count(self, obj) -> int:
        child_ids = list(obj.children.values_list('id', flat=True))
        grandchild_ids = list(Category.objects.filter(parent_id__in=child_ids).values_list('id', flat=True))
        all_ids = [obj.id, *child_ids, *grandchild_ids]
        return Product.objects.filter(category_id__in=all_ids, is_active=True).count()


class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = ['id', 'name', 'slug', 'country', 'logo_url', 'is_featured']


class SkinTypeTagSerializer(serializers.ModelSerializer):
    class Meta:
        model = SkinTypeTag
        fields = ['id', 'code', 'name', 'slug']


class SkinConcernSerializer(serializers.ModelSerializer):
    class Meta:
        model = SkinConcern
        fields = ['id', 'name', 'slug']


class ProductVariantSerializer(serializers.ModelSerializer):
    effective_price = serializers.IntegerField(read_only=True)
    discount_percent = serializers.IntegerField(read_only=True)

    class Meta:
        model = ProductVariant
        fields = [
            'id', 'title', 'color_name', 'color_hex', 'volume',
            'sku', 'price', 'discount_price', 'effective_price',
            'discount_percent', 'stock', 'is_default',
        ]


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ['id', 'image_url', 'alt_text', 'is_primary', 'sort_order']


class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = ['id', 'user_name', 'rating', 'skin_type', 'comment', 'is_approved', 'created_at']
        read_only_fields = ['id', 'user_name', 'is_approved', 'created_at']

    def get_user_name(self, obj) -> str:
        if obj.user.full_name:
            return obj.user.full_name
        p = obj.user.phone
        return f'{p[:4]}***{p[-2:]}' if len(p) >= 7 else 'کاربر مهوا'


class ProductListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    category_slug = serializers.CharField(source='category.slug', read_only=True)
    brand_name = serializers.CharField(source='brand.name', read_only=True)
    brand_slug = serializers.CharField(source='brand.slug', read_only=True)
    brand_country = serializers.CharField(source='brand.country', read_only=True)
    primary_image = serializers.SerializerMethodField()
    default_variant = serializers.SerializerMethodField()
    variants = ProductVariantSerializer(many=True, read_only=True)
    skin_types = SkinTypeTagSerializer(many=True, read_only=True)
    concerns = SkinConcernSerializer(many=True, read_only=True)
    rating_avg = serializers.SerializerMethodField()
    reviews_count = serializers.SerializerMethodField()
    is_wishlisted = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id', 'title', 'slug', 'category', 'category_name', 'category_slug',
            'brand', 'brand_name', 'brand_slug', 'brand_country', 'short_description', 'texture',
            'expiry_date', 'is_featured', 'is_special_offer', 'sales_count',
            'primary_image', 'default_variant', 'variants', 'skin_types', 'concerns',
            'rating_avg', 'reviews_count', 'is_wishlisted',
        ]

    def get_primary_image(self, obj) -> str:
        images = list(obj.images.all())
        primary = next((img for img in images if img.is_primary), None) or (images[0] if images else None)
        return primary.image_url if primary else ''

    def get_default_variant(self, obj):
        variants = list(obj.variants.all())
        v = next((item for item in variants if item.is_default), None) or (variants[0] if variants else None)
        return ProductVariantSerializer(v).data if v else None

    def _approved_reviews(self, obj):
        return [r for r in obj.reviews.all() if r.is_approved]

    def get_rating_avg(self, obj) -> float:
        approved = self._approved_reviews(obj)
        if not approved:
            return 4.8
        return round(sum(r.rating for r in approved) / len(approved), 1)

    def get_reviews_count(self, obj) -> int:
        return len(self._approved_reviews(obj))

    def get_is_wishlisted(self, obj) -> bool:
        wishlisted_ids = self.context.get('wishlisted_ids')
        if wishlisted_ids is not None:
            return obj.id in wishlisted_ids
        request = self.context.get('request')
        if not request or not request.user or not request.user.is_authenticated:
            return False
        return WishlistItem.objects.filter(user=request.user, product=obj).exists()


class ProductDetailSerializer(ProductListSerializer):
    images = ProductImageSerializer(many=True, read_only=True)
    reviews = serializers.SerializerMethodField()
    texture_display = serializers.CharField(source='get_texture_display', read_only=True)

    class Meta(ProductListSerializer.Meta):
        fields = ProductListSerializer.Meta.fields + [
            'description', 'ingredients', 'how_to_use', 'texture_display',
            'images', 'reviews', 'created_at',
        ]

    def get_reviews(self, obj):
        approved = [r for r in obj.reviews.all() if r.is_approved]
        return ReviewSerializer(approved, many=True).data


class AdminProductVariantInputSerializer(serializers.Serializer):
    id = serializers.IntegerField(required=False)
    title = serializers.CharField(max_length=120)
    color_name = serializers.CharField(max_length=80, required=False, allow_blank=True, default='')
    color_hex = serializers.CharField(max_length=16, required=False, allow_blank=True, default='')
    volume = serializers.CharField(max_length=40, required=False, allow_blank=True, default='')
    sku = serializers.CharField(max_length=64)
    price = serializers.IntegerField(min_value=1)
    discount_price = serializers.IntegerField(min_value=0, required=False, allow_null=True)
    stock = serializers.IntegerField(min_value=0, default=0)
    is_default = serializers.BooleanField(default=False)

    def validate(self, attrs):
        price = attrs.get('price', 0)
        discount_price = attrs.get('discount_price')
        if discount_price is not None:
            if discount_price == 0:
                attrs['discount_price'] = None
            elif discount_price >= price:
                raise serializers.ValidationError({'discount_price': 'قیمت تخفیف‌خورده باید کمتر از قیمت اصلی باشد.'})
        return attrs


class AdminProductImageInputSerializer(serializers.Serializer):
    image_url = serializers.CharField(max_length=400)
    alt_text = serializers.CharField(max_length=200, required=False, allow_blank=True, default='')
    is_primary = serializers.BooleanField(default=False)


class AdminProductSerializer(serializers.ModelSerializer):
    variants = ProductVariantSerializer(many=True, read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    brand_name = serializers.CharField(source='brand.name', read_only=True)
    variants_input = AdminProductVariantInputSerializer(many=True, write_only=True, required=False)
    images_input = AdminProductImageInputSerializer(many=True, write_only=True, required=False)

    class Meta:
        model = Product
        fields = [
            'id', 'title', 'slug', 'category', 'category_name', 'brand', 'brand_name',
            'short_description', 'description', 'ingredients', 'how_to_use', 'expiry_date', 'texture',
            'skin_types', 'concerns', 'is_featured', 'is_special_offer', 'is_active',
            'sales_count', 'created_at', 'variants', 'images', 'variants_input', 'images_input',
        ]
        read_only_fields = ['id', 'sales_count', 'created_at']

    def validate(self, attrs):
        variants = attrs.get('variants_input')
        if variants is not None:
            seen_skus = set()
            for v in variants:
                sku = v['sku'].strip()
                v['sku'] = sku
                if sku in seen_skus:
                    raise serializers.ValidationError({'variants_input': f'کد SKU «{sku}» در تنوع‌های محصول تکراری است.'})
                seen_skus.add(sku)
                qs = ProductVariant.objects.filter(sku=sku)
                if self.instance:
                    qs = qs.exclude(product=self.instance)
                if qs.exists():
                    raise serializers.ValidationError({'variants_input': f'کد SKU «{sku}» قبلاً برای محصول دیگری ثبت شده است.'})
        return attrs

    def create(self, validated_data):
        variants_data = validated_data.pop('variants_input', [])
        images_data = validated_data.pop('images_input', [])
        skin_types = validated_data.pop('skin_types', [])
        concerns = validated_data.pop('concerns', [])
        with transaction.atomic():
            product = Product.objects.create(**validated_data)
            if skin_types:
                product.skin_types.set(skin_types)
            if concerns:
                product.concerns.set(concerns)
            for idx, v in enumerate(variants_data):
                v_copy = dict(v)
                v_copy.pop('id', None)
                if idx == 0 and not any(x.get('is_default') for x in variants_data):
                    v_copy['is_default'] = True
                ProductVariant.objects.create(product=product, **v_copy)
            for idx, img in enumerate(images_data):
                ProductImage.objects.create(product=product, sort_order=idx, **img)
        return product

    def update(self, instance, validated_data):
        variants_data = validated_data.pop('variants_input', None)
        images_data = validated_data.pop('images_input', None)
        skin_types = validated_data.pop('skin_types', None)
        concerns = validated_data.pop('concerns', None)

        with transaction.atomic():
            for attr, val in validated_data.items():
                setattr(instance, attr, val)
            instance.save()

            if skin_types is not None:
                instance.skin_types.set(skin_types)
            if concerns is not None:
                instance.concerns.set(concerns)
            if variants_data is not None:
                # Diff-based Upsert: preserve existing variant IDs so open carts and orders remain intact
                existing_map = {v.id: v for v in instance.variants.all()}
                kept_ids = set()
                has_explicit_default = any(x.get('is_default') for x in variants_data)
                for idx, v in enumerate(variants_data):
                    v_copy = dict(v)
                    vid = v_copy.pop('id', None)
                    if idx == 0 and not has_explicit_default:
                        v_copy['is_default'] = True
                    if vid and vid in existing_map:
                        obj = existing_map[vid]
                        for k, val in v_copy.items():
                            setattr(obj, k, val)
                        obj.save()
                        kept_ids.add(vid)
                    else:
                        created = ProductVariant.objects.create(product=instance, **v_copy)
                        kept_ids.add(created.id)
                for vid, obj in existing_map.items():
                    if vid not in kept_ids:
                        obj.delete()
            if images_data is not None:
                instance.images.all().delete()
                for idx, img in enumerate(images_data):
                    ProductImage.objects.create(product=instance, sort_order=idx, **img)
        return instance


class AdminReviewSerializer(serializers.ModelSerializer):
    product_title = serializers.CharField(source='product.title', read_only=True)
    user_phone = serializers.CharField(source='user.phone', read_only=True)
    user_name = serializers.CharField(source='user.full_name', read_only=True)

    class Meta:
        model = Review
        fields = [
            'id', 'product', 'product_title', 'user', 'user_phone', 'user_name',
            'rating', 'skin_type', 'comment', 'is_approved', 'created_at',
        ]
        read_only_fields = ['id', 'product', 'user', 'created_at']
