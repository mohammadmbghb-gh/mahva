from django.test import TestCase
from rest_framework.test import APIClient
from accounts.models import User
from catalog.models import Brand, Category, Product, ProductVariant
from orders.models import Coupon, StoreSetting


class OrdersAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        StoreSetting.objects.create(pk=1, free_shipping_threshold=3_000_000, shipping_flat_cost=65_000)
        self.user = User.objects.create_user(phone='09123334455', full_name='نگار کریمی')
        self.client.force_authenticate(user=self.user)
        cat = Category.objects.create(name='ضدآفتاب', slug='sunscreen')
        brand = Brand.objects.create(name='لاروش پوزای', slug='laroche')
        product = Product.objects.create(title='ضدآفتاب فلوئید', slug='anthelios-fluid', category=cat, brand=brand)
        self.variant = ProductVariant.objects.create(
            product=product, title='۵۰ میل', sku='LRP-SUN-50', price=1_200_000, stock=20, is_default=True
        )
        Coupon.objects.create(code='MAHVA10', discount_percent=10, is_active=True)

    def test_shipping_under_and_over_3m_and_purchase_history(self):
        # 2 items = 2,400,000 (< 3,000,000) -> shipping 65,000
        res1 = self.client.post('/api/orders/checkout/', {
            'items': [{'variant_id': self.variant.id, 'quantity': 2}],
            'recipient_name': 'نگار کریمی',
            'recipient_phone': '09123334455',
            'province': 'تهران',
            'city': 'تهران',
            'postal_address': 'سعادت آباد',
        }, format='json')
        self.assertEqual(res1.status_code, 201)
        self.assertEqual(res1.data['shipping_cost'], 65_000)
        self.assertEqual(res1.data['total_amount'], 2_465_000)

        # 3 items = 3,600,000 (>= 3,000,000) -> free shipping (0)
        res2 = self.client.post('/api/orders/checkout/', {
            'items': [{'variant_id': self.variant.id, 'quantity': 3}],
            'recipient_name': 'نگار کریمی',
            'recipient_phone': '09123334455',
            'province': 'تهران',
            'city': 'تهران',
            'postal_address': 'سعادت آباد',
        }, format='json')
        self.assertEqual(res2.status_code, 201)
        self.assertEqual(res2.data['shipping_cost'], 0)
        self.assertEqual(res2.data['total_amount'], 3_600_000)

        # Mock pay order 2
        order_num = res2.data['order_number']
        pay = self.client.post(f'/api/orders/{order_num}/mock-pay/', {'success': True}, format='json')
        self.assertEqual(pay.status_code, 200)
        self.assertEqual(pay.data['order']['status'], 'paid')

        # Purchase history in user panel
        history = self.client.get('/api/orders/my-orders/')
        self.assertEqual(history.status_code, 200)
        self.assertEqual(history.data['count'], 2)
