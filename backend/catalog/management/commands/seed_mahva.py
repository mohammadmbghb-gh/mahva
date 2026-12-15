from django.core.management.base import BaseCommand
from django.utils import timezone
from accounts.models import Address, User
from catalog.models import (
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
from orders.models import Coupon, Order, OrderItem, StoreSetting


class Command(BaseCommand):
    help = 'Seed Mahva cosmetics & skincare database with initial catalog, users, coupons, and orders.'

    def handle(self, *args, **options):
        StoreSetting.objects.update_or_create(
            pk=1,
            defaults={'free_shipping_threshold': 3_000_000, 'shipping_flat_cost': 65_000},
        )

        admin_user, created = User.objects.get_or_create(
            phone='09120000000',
            defaults={'email': 'admin@mahva.ir', 'full_name': 'مدیر فروشگاه مهوا', 'is_staff': True, 'is_superuser': True},
        )
        if created:
            admin_user.set_password('MahvaAdmin123!')
            admin_user.save()

        demo_user, _ = User.objects.get_or_create(
            phone='09123456789',
            defaults={'email': 'narges@mahva.ir', 'full_name': 'نرگس رضایی', 'skin_type': 'oily'},
        )
        demo_user.set_password('MahvaUser123!')
        demo_user.save()

        Address.objects.get_or_create(
            user=demo_user,
            title='منزل',
            defaults={
                'recipient_name': 'نرگس رضایی',
                'phone': '09123456789',
                'province': 'تهران',
                'city': 'تهران',
                'postal_address': 'جردن، خیابان ناهید شرقی، پلاک ۱۸، واحد ۴',
                'postal_code': '1966943111',
                'is_default': True,
            },
        )

        # Skin types
        skin_map = {}
        for code, name in [
            ('oily', 'پوست چرب'),
            ('dry', 'پوست خشک'),
            ('combination', 'پوست مختلط'),
            ('normal', 'پوست نرمال'),
            ('sensitive', 'پوست حساس'),
        ]:
            obj, _ = SkinTypeTag.objects.get_or_create(code=code, defaults={'name': name, 'slug': code})
            skin_map[code] = obj

        # Skin concerns
        concern_map = {}
        for slug, name in [
            ('acne', 'جوش و آکنه'),
            ('dark-spots', 'لک و تیرگی'),
            ('dehydration', 'خشکی و کم‌آبی'),
            ('anti-aging', 'ضدچروک و لیفت'),
            ('pores', 'منافذ باز'),
            ('redness', 'قرمزی و حساسیت'),
        ]:
            obj, _ = SkinConcern.objects.get_or_create(slug=slug, defaults={'name': name})
            concern_map[slug] = obj

        # Categories (Khanoumi-inspired)
        def upsert_cat(slug, name, parent=None, img='', featured=False, order=0):
            obj, _ = Category.objects.update_or_create(
                slug=slug,
                defaults={'name': name, 'parent': parent, 'image_url': img, 'is_featured': featured, 'sort_order': order},
            )
            return obj

        skincare = upsert_cat('skincare', 'مراقبت پوست', None, '/media/mahva/products/serum.webp', True, 1)
        face_care = upsert_cat('face-care', 'مراقبت صورت', skincare, '/media/mahva/products/moisturizer.webp', True, 1)
        cleansers = upsert_cat('cleansers', 'پاک‌کننده و شوینده', face_care, '/media/mahva/products/cleanser.webp', True, 1)
        moisturizers = upsert_cat('moisturizers', 'کرم و آبرسان', face_care, '/media/mahva/products/moisturizer.webp', True, 2)
        sunscreens = upsert_cat('sunscreens', 'ضد آفتاب', face_care, '/media/mahva/products/cleanser.webp', True, 3)
        serums = upsert_cat('serums', 'سرم و روغن پوستی', face_care, '/media/mahva/products/serum.webp', True, 4)
        eye_care = upsert_cat('eye-care', 'مراقبت چشم و ابرو', face_care, '/media/mahva/products/vitamin-c.webp', False, 5)
        lip_care = upsert_cat('lip-care', 'مراقبت لب', face_care, '/media/mahva/products/lipstick.webp', False, 6)
        masks = upsert_cat('masks', 'ماسک و لایه‌بردار', face_care, '/media/mahva/products/compact.webp', False, 7)

        body_care = upsert_cat('body-care', 'مراقبت بدن', skincare, '/media/mahva/products/moisturizer.webp', False, 2)
        hand_nail = upsert_cat('hand-nail-care', 'مراقبت دست و ناخن', skincare, '/media/mahva/products/blush.webp', False, 3)
        skincare_tools = upsert_cat('skincare-tools', 'ابزار مراقبت پوست', skincare, '/media/mahva/products/brush.webp', False, 4)

        makeup = upsert_cat('makeup', 'آرایشی', None, '/media/mahva/products/lipstick.webp', True, 2)
        face_makeup = upsert_cat('face-makeup', 'آرایش صورت', makeup, '/media/mahva/products/compact.webp', True, 1)
        eye_makeup = upsert_cat('eye-makeup', 'آرایش چشم و ابرو', makeup, '/media/mahva/products/brush.webp', True, 2)
        lip_makeup = upsert_cat('lip-makeup', 'آرایش لب', makeup, '/media/mahva/products/lipstick.webp', True, 3)
        nail_makeup = upsert_cat('nail-makeup', 'آرایش ناخن', makeup, '/media/mahva/products/blush.webp', False, 4)
        makeup_tools = upsert_cat('makeup-tools', 'ابزار آرایشی', makeup, '/media/mahva/products/brush.webp', True, 5)

        fragrance = upsert_cat('fragrance', 'عطر و اسپری', None, '/media/mahva/products/vitamin-c.webp', True, 3)

        # Brands
        brand_map = {}
        for slug, name, country in [
            ('the-ordinary', 'اوردینری', 'کانادا'),
            ('la-roche-posay', 'لاروش پوزای', 'فرانسه'),
            ('cerave', 'سراوی', 'آمریکا'),
            ('clinique', 'کلینیک', 'آمریکا'),
            ('mac', 'مک', 'کانادا'),
            ('loreal', 'لورآل پاریس', 'فرانسه'),
            ('schon', 'شون', 'ایران'),
            ('prime', 'پرایم', 'ایران'),
        ]:
            obj, _ = Brand.objects.get_or_create(slug=slug, defaults={'name': name, 'country': country, 'is_featured': True})
            brand_map[slug] = obj

        products_seed = [
            {
                'slug': 'the-ordinary-niacinamide-10',
                'title': 'سرم ضدجوش و کنترل چربی نیاسینامید ۱۰٪ اوردینری',
                'category': serums,
                'brand': brand_map['the-ordinary'],
                'texture': 'serum',
                'short': 'کاهش منافذ باز، تنظیم ترشح چربی و روشن‌کننده‌ی ملایم پوست',
                'ingredients': 'نیاسینامید ۱۰٪، زینک PCA ۱٪، هیالورونیک اسید، گلیسیرین',
                'how': 'صبح و شب ۲ تا ۳ قطره روی پوست تمیز صورت و قبل از کرم مرطوب‌کننده ماساژ دهید.',
                'skins': ['oily', 'combination', 'sensitive'],
                'concerns': ['acne', 'pores', 'dark-spots'],
                'featured': True,
                'offer': True,
                'sales': 185,
                'img': '/media/mahva/products/serum.webp',
                'variants': [
                    {'title': '۳۰ میل', 'volume': '30ml', 'sku': 'MHV-ORD-30', 'price': 920_000, 'discount_price': 760_000, 'stock': 24, 'is_default': True},
                    {'title': '۶۰ میل (اقتصادی)', 'volume': '60ml', 'sku': 'MHV-ORD-60', 'price': 1_580_000, 'discount_price': 1_350_000, 'stock': 12},
                ],
            },
            {
                'slug': 'vitamin-c-brightening-serum',
                'title': 'سرم روشن‌کننده و ضدلک ویتامین C خالص ۱۵٪',
                'category': serums,
                'brand': brand_map['la-roche-posay'],
                'texture': 'serum',
                'short': 'رفع تیرگی، افزایش شفافیت پوست و کمک به کلاژن‌سازی',
                'ingredients': 'ال-اسکوربیک اسید ۱۵٪، فرولیک اسید، ویتامین E، عصاره گیاهی آرام‌بخش',
                'how': 'هر صبح ۴ قطره روی پوست تمیز بمالید و حتماً بعد از آن ضدآفتاب بزنید.',
                'skins': ['normal', 'dry', 'combination'],
                'concerns': ['dark-spots', 'anti-aging'],
                'featured': True,
                'offer': True,
                'sales': 142,
                'img': '/media/mahva/products/vitamin-c.webp',
                'variants': [
                    {'title': '۳۰ میل', 'volume': '30ml', 'sku': 'MHV-VC-30', 'price': 1_650_000, 'discount_price': 1_390_000, 'stock': 18, 'is_default': True},
                ],
            },
            {
                'slug': 'cerave-foaming-cleanser',
                'title': 'ژل شستشوی صورت فومینگ سراوی مناسب پوست چرب و نرمال',
                'category': cleansers,
                'brand': brand_map['cerave'],
                'texture': 'gel',
                'short': 'پاکسازی عمیق منافذ بدون ایجاد خشکی و کشیدگی با سرامید و نیاسینامید',
                'ingredients': '۳ سرامید ضروری، نیاسینامید، هیالورونیک اسید، فاقد صابون و عطر',
                'how': 'صبح و شب مقدار کمی روی پوست مرطوب ماساژ داده و با آب ولرم آبکشی کنید.',
                'skins': ['oily', 'combination', 'normal'],
                'concerns': ['acne', 'pores'],
                'featured': True,
                'offer': False,
                'sales': 210,
                'img': '/media/mahva/products/cleanser.webp',
                'variants': [
                    {'title': '۲۳۶ میل', 'volume': '236ml', 'sku': 'MHV-CRV-236', 'price': 980_000, 'discount_price': None, 'stock': 30, 'is_default': True},
                    {'title': '۴۷۳ میل', 'volume': '473ml', 'sku': 'MHV-CRV-473', 'price': 1_450_000, 'discount_price': 1_290_000, 'stock': 16},
                ],
            },
            {
                'slug': 'clinique-moisture-surge',
                'title': 'کرم ژل آبرسان ۷۲ ساعته کلینیک مویسچر سرج',
                'category': moisturizers,
                'brand': brand_map['clinique'],
                'texture': 'gel',
                'short': 'آبرسانی عمیق و سبک بدون چربی، مناسب زیرسازی آرایش',
                'ingredients': 'آلوئه‌ورا بیوفرمنت، هیالورونیک اسید، ویتامین C و E، فاقد چربی',
                'how': 'صبح و شب به عنوان مرحله آخر روتین رطوبت‌رسانی روی صورت و گردن استفاده شود.',
                'skins': ['dry', 'combination', 'oily', 'sensitive'],
                'concerns': ['dehydration', 'redness'],
                'featured': True,
                'offer': True,
                'sales': 160,
                'img': '/media/mahva/products/moisturizer.webp',
                'variants': [
                    {'title': '۵۰ میل', 'volume': '50ml', 'sku': 'MHV-CLN-50', 'price': 2_100_000, 'discount_price': 1_790_000, 'stock': 14, 'is_default': True},
                ],
            },
            {
                'slug': 'laroche-anthelios-spf50',
                'title': 'ضد آفتاب فلوئید بی‌رنگ لاروش پوزای مدل آنتلیوس SPF50',
                'category': sunscreens,
                'brand': brand_map['la-roche-posay'],
                'texture': 'fluid',
                'short': 'بافت فوق‌سبک، مقاوم در برابر آب و تعریق، بدون رد سفیدی',
                'ingredients': 'فیلترهای Mexoryl 400، آب چشمه حرارتی لاروش پوزای، آنتی‌اکسیدان',
                'how': '۲۰ دقیقه قبل از قرار گرفتن در معرض آفتاب به اندازه دو بند انگشت استفاده و هر ۲ ساعت تمدید شود.',
                'skins': ['oily', 'combination', 'sensitive', 'normal'],
                'concerns': ['dark-spots', 'redness', 'anti-aging'],
                'featured': True,
                'offer': True,
                'sales': 265,
                'img': '/media/mahva/products/cleanser.webp',
                'variants': [
                    {'title': '۵۰ میل (بی‌رنگ)', 'volume': '50ml', 'sku': 'MHV-LRP-50', 'price': 1_380_000, 'discount_price': 1_190_000, 'stock': 22, 'is_default': True},
                ],
            },
            {
                'slug': 'mac-matte-lipstick',
                'title': 'رژ لب جامد مخملی مک سری Matte با ماندگاری بالا',
                'category': lip_makeup,
                'brand': brand_map['mac'],
                'texture': 'powder',
                'short': 'پوشش‌دهی یکدست، پیگمنت غنی و بدون ایجاد خشکی روی لب',
                'ingredients': 'شی باتر، ویتامین E، موم گیاهی نرم‌کننده',
                'how': 'مستقیماً روی لب تمیز یا پس از بالم لب و خط لب هم‌رنگ استفاده شود.',
                'skins': ['normal', 'dry', 'combination'],
                'concerns': ['dehydration'],
                'featured': True,
                'offer': True,
                'sales': 195,
                'img': '/media/mahva/products/lipstick.webp',
                'variants': [
                    {'title': 'رز نود #602', 'color_name': 'رز نود', 'color_hex': '#C97B84', 'sku': 'MHV-MAC-602', 'price': 1_250_000, 'discount_price': 1_050_000, 'stock': 18, 'is_default': True},
                    {'title': 'تراکوتا گرم #646', 'color_name': 'تراکوتا گرم', 'color_hex': '#B85D43', 'sku': 'MHV-MAC-646', 'price': 1_250_000, 'discount_price': 1_050_000, 'stock': 12},
                    {'title': 'یاقوتی کلاسیک #707', 'color_name': 'یاقوتی کلاسیک', 'color_hex': '#9E2A3B', 'sku': 'MHV-MAC-707', 'price': 1_250_000, 'discount_price': 1_050_000, 'stock': 9},
                ],
            },
            {
                'slug': 'loreal-infallible-compact',
                'title': 'پنکک و پودر فیکس ضدآب لورآل مدل Infallible 24H',
                'category': face_makeup,
                'brand': brand_map['loreal'],
                'texture': 'powder',
                'short': 'پوشانندگی کرم‌پودر با سبکی پنکک، مات‌کننده و بدون ماسیدگی',
                'ingredients': 'میکروپیگمنت‌های مات‌کننده، ویتامین E، فاقد چربی کومدوژنیک',
                'how': 'با پد یا براش پودر به آرامی روی صورت فید کنید.',
                'skins': ['oily', 'combination', 'normal'],
                'concerns': ['pores'],
                'featured': True,
                'offer': False,
                'sales': 132,
                'img': '/media/mahva/products/compact.webp',
                'variants': [
                    {'title': 'عاجی روشن #120', 'color_name': 'عاجی روشن', 'color_hex': '#F3DFCE', 'sku': 'MHV-LOR-120', 'price': 890_000, 'discount_price': 770_000, 'stock': 20, 'is_default': True},
                    {'title': 'بژ طبیعی #140', 'color_name': 'بژ طبیعی', 'color_hex': '#E6C6A8', 'sku': 'MHV-LOR-140', 'price': 890_000, 'discount_price': 770_000, 'stock': 15},
                ],
            },
            {
                'slug': 'velvet-peach-blush',
                'title': 'رژگونه فشرده مخملی مهوا با رنگدانه طبیعی',
                'category': face_makeup,
                'brand': brand_map['schon'],
                'texture': 'powder',
                'short': 'بافت ابریشمی با فید آسان و درخشش طبیعی روی گونه',
                'ingredients': 'روغن بادام شیرین، عصاره بابونه، رنگدانه‌های معدنی',
                'how': 'با براش رژگونه از سیب گونه به سمت شقیقه پخش کنید.',
                'skins': ['normal', 'dry', 'oily', 'sensitive'],
                'concerns': ['redness'],
                'featured': False,
                'offer': True,
                'sales': 98,
                'img': '/media/mahva/products/blush.webp',
                'variants': [
                    {'title': 'هلویی ملایم #01', 'color_name': 'هلویی ملایم', 'color_hex': '#E69F8A', 'sku': 'MHV-BL-01', 'price': 480_000, 'discount_price': 395_000, 'stock': 25, 'is_default': True},
                    {'title': 'رز صورتی #02', 'color_name': 'رز صورتی', 'color_hex': '#D88492', 'sku': 'MHV-BL-02', 'price': 480_000, 'discount_price': 395_000, 'stock': 19},
                ],
            },
            {
                'slug': 'pro-sage-brush-set',
                'title': 'ست براش آرایشی حرفه‌ای دسته مریم‌گلی (۵ تکه)',
                'category': makeup_tools,
                'brand': brand_map['prime'],
                'texture': 'tool',
                'short': 'الیاف مصنوعی فوق‌نرم بدون ریزش، مناسب کرم‌پودر، رژگونه و سایه',
                'ingredients': 'الیاف تک‌لایه ابریشمی وگان با دسته ارگونومیک مات',
                'how': 'ماهی یک‌بار با شوینده ملایم شسته و به صورت افقی خشک کنید.',
                'skins': ['sensitive', 'normal', 'oily', 'dry'],
                'concerns': ['redness'],
                'featured': True,
                'offer': False,
                'sales': 114,
                'img': '/media/mahva/products/brush.webp',
                'variants': [
                    {'title': 'ست ۵ عددی با کیف', 'sku': 'MHV-BR-05', 'price': 790_000, 'discount_price': 680_000, 'stock': 16, 'is_default': True},
                ],
            },
            {
                'slug': 'hyaluronic-eye-serum',
                'title': 'کرم دور چشم ضدتیرگی و پف هیالورونیک پلاس',
                'category': eye_care,
                'brand': brand_map['la-roche-posay'],
                'texture': 'cream',
                'short': 'رفع کبودی، کاهش خطوط پنجه کلاغی و آبرسانی فوری دور چشم',
                'ingredients': 'کافئین ۲٪، هیالورونیک اسید، پپتیدهای ترمیمی، نیاسینامید',
                'how': 'صبح و شب به اندازه یک دانه برنج با انگشت حلقه به صورت ضربه‌ای دور چشم بزنید.',
                'skins': ['dry', 'normal', 'sensitive', 'combination'],
                'concerns': ['anti-aging', 'dark-spots', 'dehydration'],
                'featured': False,
                'offer': True,
                'sales': 87,
                'img': '/media/mahva/products/moisturizer.webp',
                'variants': [
                    {'title': '۱۵ میل', 'volume': '15ml', 'sku': 'MHV-EYE-15', 'price': 1_120_000, 'discount_price': 940_000, 'stock': 14, 'is_default': True},
                ],
            },
            {
                'slug': 'schon-herbal-body-lotion',
                'title': 'لوسیون بدن آبرسان و مغذی عصاره آووکادو شون',
                'category': body_care,
                'brand': brand_map['schon'],
                'texture': 'lotion',
                'short': 'جذب سریع بدون چسبندگی با ماندگاری رطوبت ۲۴ ساعته',
                'ingredients': 'روغن آووکادو، شی باتر، ویتامین E و B5',
                'how': 'پس از استحمام روی پوست نیمه‌مرطوب بدن ماساژ دهید.',
                'skins': ['dry', 'normal', 'sensitive'],
                'concerns': ['dehydration'],
                'featured': False,
                'offer': False,
                'sales': 134,
                'img': '/media/mahva/products/moisturizer.webp',
                'variants': [
                    {'title': '۳۰۰ میل', 'volume': '300ml', 'sku': 'MHV-SCH-300', 'price': 295_000, 'discount_price': 245_000, 'stock': 40, 'is_default': True},
                ],
            },
            {
                'slug': 'botanical-amber-eau-de-parfum',
                'title': 'ادوپرفیوم زنانه رز سفید و کهربا مهوا (۱۰۰ میل)',
                'category': fragrance,
                'brand': brand_map['clinique'],
                'texture': 'liquid',
                'short': 'رایحه گلی-چوبی ملایم و ماندگار مناسب چهار فصل',
                'ingredients': 'نت آغازین ترنج و گلابی، نت میانی رز سفید و یاس، نت پایه چوب صندل و کهربا',
                'how': 'روی نقاط نبض مچ دست و گردن از فاصله ۱۵ سانتی‌متری اسپری کنید.',
                'skins': ['normal'],
                'concerns': [],
                'featured': True,
                'offer': True,
                'sales': 76,
                'img': '/media/mahva/products/vitamin-c.webp',
                'variants': [
                    {'title': '۱۰۰ میل', 'volume': '100ml', 'sku': 'MHV-PRF-100', 'price': 3_450_000, 'discount_price': 2_980_000, 'stock': 10, 'is_default': True},
                ],
            },
        ]

        created_products = []
        for item in products_seed:
            prod, _ = Product.objects.update_or_create(
                slug=item['slug'],
                defaults={
                    'title': item['title'],
                    'category': item['category'],
                    'brand': item['brand'],
                    'short_description': item['short'],
                    'description': f"{item['title']} با فرمولاسیون استاندارد و ضمانت اصالت کالا در فروشگاه تخصصی مهوا عرضه می‌شود. {item['short']}.",
                    'ingredients': item['ingredients'],
                    'how_to_use': item['how'],
                    'texture': item['texture'],
                    'is_featured': item['featured'],
                    'is_special_offer': item['offer'],
                    'is_active': True,
                    'sales_count': item['sales'],
                },
            )
            prod.skin_types.set([skin_map[s] for s in item['skins']])
            prod.concerns.set([concern_map[c] for c in item['concerns']])

            for v in item['variants']:
                ProductVariant.objects.update_or_create(
                    sku=v['sku'],
                    defaults={
                        'product': prod,
                        'title': v['title'],
                        'color_name': v.get('color_name', ''),
                        'color_hex': v.get('color_hex', ''),
                        'volume': v.get('volume', ''),
                        'price': v['price'],
                        'discount_price': v.get('discount_price'),
                        'stock': v['stock'],
                        'is_default': v.get('is_default', False),
                    },
                )

            if not prod.images.exists():
                ProductImage.objects.create(product=prod, image_url=item['img'], alt_text=prod.title, is_primary=True, sort_order=0)

            created_products.append(prod)

        # Wishlist & Reviews
        for p in created_products[:3]:
            WishlistItem.objects.get_or_create(user=demo_user, product=p)
            Review.objects.get_or_create(
                user=demo_user,
                product=p,
                defaults={
                    'rating': 5,
                    'skin_type': 'پوست چرب',
                    'comment': 'بافت خیلی سبک و عالی داشت، اصلاً حس چربی روی پوست باقی نمی‌ذاره و ارسال مهوا هم بسیار سریع بود.',
                    'is_approved': True,
                },
            )

        # Coupons
        Coupon.objects.update_or_create(code='MAHVA10', defaults={'discount_percent': 10, 'max_discount': 400_000, 'min_order_amount': 500_000, 'is_active': True})
        Coupon.objects.update_or_create(code='SKIN20', defaults={'discount_percent': 20, 'max_discount': 600_000, 'min_order_amount': 1_000_000, 'is_active': True})

        # Sample purchase history orders for demo_user
        if not Order.objects.filter(user=demo_user).exists():
            v1 = created_products[0].variants.first()
            v2 = created_products[3].variants.first()
            sub1 = v1.effective_price + v2.effective_price
            o1 = Order.objects.create(
                order_number='MHV-24091001',
                user=demo_user,
                recipient_name='نرگس رضایی',
                recipient_phone='09123456789',
                province='تهران',
                city='تهران',
                postal_address='جردن، خیابان ناهید شرقی، پلاک ۱۸، واحد ۴',
                postal_code='1966943111',
                subtotal=sub1,
                discount_amount=0,
                shipping_cost=65_000,
                total_amount=sub1 + 65_000,
                status='delivered',
                payment_ref='MOCK-99887766',
                paid_at=timezone.now(),
            )
            OrderItem.objects.create(order=o1, product=v1.product, variant=v1, product_title=v1.product.title, variant_title=v1.title, image_url='/media/mahva/products/serum.webp', unit_price=v1.effective_price, quantity=1, line_total=v1.effective_price)
            OrderItem.objects.create(order=o1, product=v2.product, variant=v2, product_title=v2.product.title, variant_title=v2.title, image_url='/media/mahva/products/moisturizer.webp', unit_price=v2.effective_price, quantity=1, line_total=v2.effective_price)

            v3 = created_products[11].variants.first()
            sub2 = v3.effective_price * 2  # Over 3,000,000 -> Free shipping
            o2 = Order.objects.create(
                order_number='MHV-24091002',
                user=demo_user,
                recipient_name='نرگس رضایی',
                recipient_phone='09123456789',
                province='تهران',
                city='تهران',
                postal_address='جردن، خیابان ناهید شرقی، پلاک ۱۸، واحد ۴',
                postal_code='1966943111',
                subtotal=sub2,
                discount_amount=0,
                shipping_cost=0,
                total_amount=sub2,
                status='processing',
                payment_ref='MOCK-55443322',
                paid_at=timezone.now(),
            )
            OrderItem.objects.create(order=o2, product=v3.product, variant=v3, product_title=v3.product.title, variant_title=v3.title, image_url='/media/mahva/products/vitamin-c.webp', unit_price=v3.effective_price, quantity=2, line_total=sub2)

        self.stdout.write(self.style.SUCCESS('Mahva seed completed successfully!'))
