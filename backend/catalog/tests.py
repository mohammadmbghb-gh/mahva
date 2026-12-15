from django.test import TestCase
from rest_framework.test import APIClient
from accounts.models import User
from catalog.models import Brand, Category, Product, ProductVariant, SkinConcern, SkinTypeTag


class CatalogAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(phone='09121112233', full_name='مریم', skin_type='oily')
        self.parent = Category.objects.create(name='مراقبت پوست', slug='skincare', is_featured=True)
        self.child = Category.objects.create(name='سرم پوستی', slug='serum', parent=self.parent)
        self.brand = Brand.objects.create(name='اوردینری', slug='the-ordinary', country='کانادا')
        self.skin_oily = SkinTypeTag.objects.create(code='oily', name='پوست چرب', slug='oily')
        self.concern = SkinConcern.objects.create(name='جوش و آکنه', slug='acne')

        self.product = Product.objects.create(
            title='سرم نیاسینامید ۱۰ درصد',
            slug='niacinamide-10',
            category=self.child,
            brand=self.brand,
            texture='serum',
            is_featured=True,
            is_special_offer=True,
        )
        self.product.skin_types.add(self.skin_oily)
        self.product.concerns.add(self.concern)
        ProductVariant.objects.create(
            product=self.product,
            title='۳۰ میل',
            volume='30ml',
            sku='ORD-NIA-30',
            price=850_000,
            discount_price=690_000,
            stock=15,
            is_default=True,
        )

    def test_parent_category_filter_and_recommendations_and_wishlist(self):
        res = self.client.get('/api/catalog/products/?category=skincare&skin_type=oily&concern=acne')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data['count'], 1)
        self.assertEqual(res.data['results'][0]['default_variant']['effective_price'], 690_000)

        self.client.force_authenticate(user=self.user)
        rec = self.client.get('/api/catalog/recommendations/')
        self.assertEqual(rec.status_code, 200)
        self.assertEqual(rec.data['skin_type'], 'oily')
        self.assertEqual(len(rec.data['results']), 1)

        tog = self.client.post('/api/catalog/wishlist/toggle/', {'product_id': self.product.id}, format='json')
        self.assertEqual(tog.status_code, 201)
        self.assertTrue(tog.data['wishlisted'])
        wl = self.client.get('/api/catalog/wishlist/')
        self.assertEqual(len(wl.data), 1)
