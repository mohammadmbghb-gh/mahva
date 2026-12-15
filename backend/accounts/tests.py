from django.test import TestCase, override_settings
from rest_framework.test import APIClient
from accounts.models import User


class AccountsAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()

    @override_settings(DEBUG=True)
    def test_otp_flow_and_profile_skin_type_and_address(self):
        res = self.client.post('/api/accounts/otp/request/', {'phone': '09123456789'}, format='json')
        self.assertEqual(res.status_code, 200)
        code = res.data['debug_code']

        verify = self.client.post('/api/accounts/otp/verify/', {
            'phone': '09123456789',
            'code': code,
            'full_name': 'سارا محمدی',
        }, format='json')
        self.assertEqual(verify.status_code, 200)
        token = verify.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

        me = self.client.patch('/api/accounts/me/', {'skin_type': 'oily'}, format='json')
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.data['skin_type'], 'oily')

        addr = self.client.post('/api/accounts/addresses/', {
            'title': 'منزل',
            'recipient_name': 'سارا محمدی',
            'phone': '09123456789',
            'province': 'تهران',
            'city': 'تهران',
            'postal_address': 'خیابان ولیعصر، پلاک ۱۲',
            'postal_code': '1234567890',
        }, format='json')
        self.assertEqual(addr.status_code, 201)
        self.assertTrue(addr.data['is_default'])

        me_after = self.client.get('/api/accounts/me/')
        self.assertEqual(me_after.data['addresses_count'], 1)

    def test_admin_login_via_email_and_password(self):
        User.objects.create_superuser(phone='09120000000', email='admin@mahva.ir', password='MahvaAdmin123!', full_name='مدیر مهوا')
        res = self.client.post('/api/accounts/login/', {'email': 'admin@mahva.ir', 'password': 'MahvaAdmin123!'}, format='json')
        self.assertEqual(res.status_code, 200)
        self.assertTrue(res.data['user']['is_staff'])
