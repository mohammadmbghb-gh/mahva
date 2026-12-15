import Link from 'next/link'

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-5">
      <div className="rounded-3xl border border-[var(--mahva-border)] bg-white p-6 sm:p-8 space-y-4">
        <h1 className="text-2xl font-black text-[var(--mahva-primary)]">درباره فروشگاه تخصصی مهوا</h1>
        <p className="text-sm leading-7 text-[var(--mahva-text)]">
          فروشگاه آنلاین <strong>مهوا</strong> با هدف ارائه‌ی محصولات اصیل مراقبت از پوست، لوازم آرایشی و عطر از برندهای معتبر جهانی و ایرانی راه‌اندازی شده است. در مهوا، شما می‌توانید بر اساس <strong>نوع پوست</strong> و <strong>نیاز پوستی</strong> خود دقیق‌ترین انتخاب را داشته باشید.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
          <div className="rounded-2xl bg-[var(--mahva-surface)] p-4">
            <div className="font-black text-[var(--mahva-primary)]">ضمانت اصالت ۱۰۰٪</div>
            <p className="mt-1 text-[var(--mahva-muted)]">تامین مستقیم از منابع معتبر و دارای بچ‌کد قابل استعلام.</p>
          </div>
          <div className="rounded-2xl bg-[var(--mahva-surface)] p-4">
            <div className="font-black text-[var(--mahva-primary)]">پیشنهاد بر اساس نوع پوست</div>
            <p className="mt-1 text-[var(--mahva-muted)]">ثبت نوع پوست در پنل کاربری و نمایش محصولات متناسب.</p>
          </div>
          <div className="rounded-2xl bg-[var(--mahva-surface)] p-4">
            <div className="font-black text-[var(--mahva-primary)]">ارسال رایگان بالای ۳ میلیون</div>
            <p className="mt-1 text-[var(--mahva-muted)]">بسته‌بندی ایمن و ارسال سریع به سراسر ایران.</p>
          </div>
        </div>
        <div className="pt-2">
          <Link href="/products" className="inline-block rounded-xl bg-[var(--mahva-primary)] px-5 py-2.5 text-xs font-bold text-white">
            مشاهده محصولات فروشگاه
          </Link>
        </div>
      </div>
    </div>
  )
}
