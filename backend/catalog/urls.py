from django.urls import path
from .views import (
    BrandListView,
    CategoryTreeView,
    FilterMetadataView,
    ProductDetailView,
    ProductListView,
    ProductReviewCreateView,
    SkinRecommendationsView,
    WishlistListView,
    WishlistToggleView,
)

urlpatterns = [
    path('categories/', CategoryTreeView.as_view(), name='category-tree'),
    path('brands/', BrandListView.as_view(), name='brand-list'),
    path('filters/', FilterMetadataView.as_view(), name='filter-metadata'),
    path('products/', ProductListView.as_view(), name='product-list'),
    path('products/<str:slug>/', ProductDetailView.as_view(), name='product-detail'),
    path('products/<str:slug>/reviews/', ProductReviewCreateView.as_view(), name='product-review-create'),
    path('recommendations/', SkinRecommendationsView.as_view(), name='skin-recommendations'),
    path('wishlist/', WishlistListView.as_view(), name='wishlist-list'),
    path('wishlist/toggle/', WishlistToggleView.as_view(), name='wishlist-toggle'),
]
