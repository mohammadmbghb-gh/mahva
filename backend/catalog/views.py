from django.core.cache import cache
from django.db.models import Count, Min, Q
from django.db.models.deletion import ProtectedError
from django.db.models.functions import Coalesce
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    Brand,
    Category,
    Product,
    Review,
    SkinConcern,
    SkinTypeTag,
    WishlistItem,
)
from .serializers import (
    AdminProductSerializer,
    AdminReviewSerializer,
    BrandSerializer,
    CategorySerializer,
    ProductDetailSerializer,
    ProductListSerializer,
    ReviewSerializer,
    SkinConcernSerializer,
    SkinTypeTagSerializer,
)


CACHE_KEY_CATEGORIES = 'mahva:category_tree'
CACHE_KEY_BRANDS = 'mahva:brand_list'
CACHE_KEY_FILTERS = 'mahva:filter_metadata'
CATALOG_CACHE_TTL = 300


def _invalidate_catalog_cache():
    cache.delete_many([CACHE_KEY_CATEGORIES, CACHE_KEY_BRANDS, CACHE_KEY_FILTERS])


def _get_wishlisted_ids(request) -> set[int]:
    if not request or not request.user or not request.user.is_authenticated:
        return set()
    return set(WishlistItem.objects.filter(user=request.user).values_list('product_id', flat=True))


def _collect_descendant_category_ids(slug: str) -> list[int]:
    all_cats = list(Category.objects.values('id', 'slug', 'parent_id'))
    target = next((c for c in all_cats if c['slug'] == slug), None)
    if not target:
        return []
    children_map: dict[int | None, list[int]] = {}
    for c in all_cats:
        children_map.setdefault(c['parent_id'], []).append(c['id'])
    ids = [target['id']]
    frontier = [target['id']]
    while frontier:
        next_level = []
        for cid in frontier:
            next_level.extend(children_map.get(cid, []))
        ids.extend(next_level)
        frontier = next_level
    return ids


def _build_category_tree() -> list[dict]:
    categories = list(Category.objects.all().order_by('sort_order', 'id'))
    counts = dict(
        Product.objects.filter(is_active=True)
        .values('category_id')
        .annotate(cnt=Count('id'))
        .values_list('category_id', 'cnt')
    )
    nodes_by_id: dict[int, dict] = {}
    roots: list[dict] = []
    for c in categories:
        nodes_by_id[c.id] = {
            'id': c.id,
            'name': c.name,
            'slug': c.slug,
            'parent': c.parent_id,
            'icon': c.icon,
            'image_url': c.image_url,
            'is_featured': c.is_featured,
            'sort_order': c.sort_order,
            'products_count': counts.get(c.id, 0),
            'children': [],
        }
    for c in categories:
        node = nodes_by_id[c.id]
        if c.parent_id and c.parent_id in nodes_by_id:
            nodes_by_id[c.parent_id]['children'].append(node)
        else:
            roots.append(node)

    def sum_counts(node: dict) -> int:
        total = node['products_count']
        for child in node['children']:
            total += sum_counts(child)
        node['products_count'] = total
        return total

    for r in roots:
        sum_counts(r)
    return roots


class CategoryTreeView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        data = cache.get(CACHE_KEY_CATEGORIES)
        if data is None:
            data = _build_category_tree()
            cache.set(CACHE_KEY_CATEGORIES, data, CATALOG_CACHE_TTL)
        return Response(data)


class BrandListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = BrandSerializer
    queryset = Brand.objects.all()
    pagination_class = None

    def list(self, request, *args, **kwargs):
        data = cache.get(CACHE_KEY_BRANDS)
        if data is None:
            data = self.get_serializer(self.get_queryset(), many=True).data
            cache.set(CACHE_KEY_BRANDS, data, CATALOG_CACHE_TTL)
        return Response(data)


class FilterMetadataView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        data = cache.get(CACHE_KEY_FILTERS)
        if data is None:
            data = {
                'skin_types': SkinTypeTagSerializer(SkinTypeTag.objects.all(), many=True).data,
                'concerns': SkinConcernSerializer(SkinConcern.objects.all(), many=True).data,
                'textures': [{'value': k, 'label': v} for k, v in Product.TEXTURE_CHOICES],
            }
            cache.set(CACHE_KEY_FILTERS, data, CATALOG_CACHE_TTL)
        return Response(data)


class ProductListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = ProductListSerializer

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx['wishlisted_ids'] = _get_wishlisted_ids(self.request)
        return ctx

    def get_queryset(self):
        qs = (
            Product.objects.filter(is_active=True)
            .select_related('category', 'brand')
            .prefetch_related('variants', 'images', 'skin_types', 'concerns', 'reviews')
            .annotate(
                min_eff_price=Min(Coalesce('variants__discount_price', 'variants__price'))
            )
            .distinct()
        )
        p = self.request.query_params

        if category_slug := p.get('category'):
            cat_ids = _collect_descendant_category_ids(category_slug)
            qs = qs.filter(category_id__in=cat_ids) if cat_ids else qs.none()

        if brand_slug := p.get('brand'):
            qs = qs.filter(brand__slug=brand_slug)

        if skin_type := p.get('skin_type'):
            qs = qs.filter(Q(skin_types__code=skin_type) | Q(skin_types__slug=skin_type))

        if concern := p.get('concern'):
            qs = qs.filter(concerns__slug=concern)

        if texture := p.get('texture'):
            qs = qs.filter(texture=texture)

        if p.get('in_stock') == 'true':
            qs = qs.filter(variants__stock__gt=0)

        if p.get('special_offer') == 'true':
            qs = qs.filter(is_special_offer=True)

        if p.get('featured') == 'true':
            qs = qs.filter(is_featured=True)

        if min_price := p.get('min_price'):
            if min_price.isdigit():
                qs = qs.filter(min_eff_price__gte=int(min_price))

        if max_price := p.get('max_price'):
            if max_price.isdigit():
                qs = qs.filter(min_eff_price__lte=int(max_price))

        if search := p.get('search'):
            qs = qs.filter(
                Q(title__icontains=search)
                | Q(short_description__icontains=search)
                | Q(ingredients__icontains=search)
                | Q(brand__name__icontains=search)
                | Q(category__name__icontains=search)
            )

        ordering = p.get('ordering', 'newest')
        if ordering == 'price_asc':
            qs = qs.order_by('min_eff_price', '-id')
        elif ordering == 'price_desc':
            qs = qs.order_by('-min_eff_price', '-id')
        elif ordering == 'bestseller':
            qs = qs.order_by('-sales_count', '-id')
        else:
            qs = qs.order_by('-created_at', '-id')

        return qs


class ProductDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, slug: str):
        product = get_object_or_404(
            Product.objects.filter(is_active=True)
            .select_related('category', 'brand')
            .prefetch_related('variants', 'images', 'skin_types', 'concerns', 'reviews__user'),
            slug=slug,
        )
        ctx = {'request': request, 'wishlisted_ids': _get_wishlisted_ids(request)}
        data = ProductDetailSerializer(product, context=ctx).data
        related_qs = (
            Product.objects.filter(is_active=True, category=product.category)
            .exclude(pk=product.pk)
            .select_related('category', 'brand')
            .prefetch_related('variants', 'images', 'skin_types', 'concerns', 'reviews')[:6]
        )
        data['related_products'] = ProductListSerializer(
            related_qs, many=True, context=ctx
        ).data
        return Response(data)


class SkinRecommendationsView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        skin = request.query_params.get('skin_type')
        if not skin and request.user.is_authenticated and request.user.skin_type != 'unknown':
            skin = request.user.skin_type

        qs = (
            Product.objects.filter(is_active=True)
            .select_related('category', 'brand')
            .prefetch_related('variants', 'images', 'skin_types', 'concerns', 'reviews')
        )
        if skin and skin != 'unknown':
            qs = qs.filter(skin_types__code=skin).distinct()
        else:
            qs = qs.filter(is_featured=True)

        products = qs.order_by('-sales_count')[:8]
        ctx = {'request': request, 'wishlisted_ids': _get_wishlisted_ids(request)}
        return Response({
            'skin_type': skin or 'unknown',
            'results': ProductListSerializer(products, many=True, context=ctx).data,
        })


class ProductReviewCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, slug: str):
        product = get_object_or_404(Product, slug=slug, is_active=True)
        serializer = ReviewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        skin_label = request.user.get_skin_type_display() if request.user.skin_type != 'unknown' else ''
        review = serializer.save(user=request.user, product=product, skin_type=skin_label)
        return Response(ReviewSerializer(review).data, status=status.HTTP_201_CREATED)


class WishlistListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        product_ids = WishlistItem.objects.filter(user=request.user).values_list('product_id', flat=True)
        products = (
            Product.objects.filter(id__in=product_ids, is_active=True)
            .select_related('category', 'brand')
            .prefetch_related('variants', 'images', 'skin_types', 'concerns', 'reviews')
        )
        return Response(
            ProductListSerializer(
                products,
                many=True,
                context={'request': request, 'wishlisted_ids': set(product_ids)},
            ).data
        )


class WishlistToggleView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        product_id = request.data.get('product_id')
        product = get_object_or_404(Product, pk=product_id, is_active=True)
        item = WishlistItem.objects.filter(user=request.user, product=product).first()
        if item:
            item.delete()
            return Response({'wishlisted': False, 'product_id': product.id})
        WishlistItem.objects.create(user=request.user, product=product)
        return Response({'wishlisted': True, 'product_id': product.id}, status=status.HTTP_201_CREATED)


class AdminCategoryViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAdminUser]
    serializer_class = CategorySerializer
    queryset = Category.objects.all().order_by('sort_order', 'id')
    pagination_class = None

    def perform_create(self, serializer):
        serializer.save()
        _invalidate_catalog_cache()

    def perform_update(self, serializer):
        serializer.save()
        _invalidate_catalog_cache()

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.children.exists():
            return Response(
                {'detail': 'این دسته‌بندی دارای زیرمجموعه است و تا زمان حذف زیرمجموعه‌ها قابل حذف نیست.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            self.perform_destroy(instance)
        except ProtectedError:
            return Response(
                {'detail': 'این دسته‌بندی دارای محصول فعال است و نمی‌توان آن را حذف کرد.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        _invalidate_catalog_cache()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminBrandViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAdminUser]
    serializer_class = BrandSerializer
    queryset = Brand.objects.all()
    pagination_class = None

    def perform_create(self, serializer):
        serializer.save()
        _invalidate_catalog_cache()

    def perform_update(self, serializer):
        serializer.save()
        _invalidate_catalog_cache()

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        try:
            self.perform_destroy(instance)
        except ProtectedError:
            return Response(
                {'detail': 'این برند دارای محصول ثبت‌شده است و قابل حذف نیست.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        _invalidate_catalog_cache()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminProductViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAdminUser]
    serializer_class = AdminProductSerializer
    queryset = (
        Product.objects.all()
        .select_related('category', 'brand')
        .prefetch_related('variants', 'images', 'skin_types', 'concerns')
    )
    search_fields = ['title', 'slug', 'brand__name', 'category__name']
    filterset_fields = ['category', 'brand', 'is_active', 'is_special_offer', 'is_featured', 'texture']

    def perform_create(self, serializer):
        serializer.save()
        _invalidate_catalog_cache()

    def perform_update(self, serializer):
        serializer.save()
        _invalidate_catalog_cache()

    def perform_destroy(self, instance):
        instance.delete()
        _invalidate_catalog_cache()


class AdminReviewViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAdminUser]
    serializer_class = AdminReviewSerializer
    queryset = Review.objects.all().select_related('product', 'user')
    filterset_fields = ['is_approved', 'rating', 'product']
