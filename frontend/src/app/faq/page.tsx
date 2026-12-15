export default function FaqPage() {
  const items = [
    {
      q: 'شرایط ارسال رایگان در فروشگاه مهوا چگونه است؟',
      a: 'تمامی سفارش‌هایی که مبلغ خالص آن‌ها ۳,۰۰۰,۰۰۰ تومان یا بیشتر باشد به صورت کاملاً رایگان به سراسر کشور ارسال می‌شوند.',
    },
    {
      q: 'چگونه محصولات متناسب با نوع پوست خود را پیدا کنم؟',
      a: 'می‌توانید در صفحه‌ی پنل کاربری نوع پوست خود (چرب، خشک، مختلط، حساس یا نرمال) را ثبت کنید یا در صفحه‌ی دسته‌بندی‌ها از فیلتر تخصصی نوع پوست استفاده کنید.',
    },
    {
      q: 'چطور وضعیت سفارش‌های خود را پیگیری کنم؟',
      a: 'پس از ورود با شماره موبایل در بخش «پنل کاربری > خریدهای من»، تاریخچه کامل خریدها و وضعیت لحظه‌ای هر سفارش قابل مشاهده است.',
    },
  ]

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-4">
      <h1 className="text-2xl font-black text-[var(--mahva-primary)]">سوالات متداول مهوا</h1>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.q} className="rounded-2xl border border-[var(--mahva-border)] bg-white p-5 space-y-2">
            <h2 className="text-sm font-black">{item.q}</h2>
            <p className="text-xs leading-6 text-[var(--mahva-muted)]">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
