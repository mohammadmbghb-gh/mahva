export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="rounded-3xl border border-[var(--mahva-border)] bg-white p-6 sm:p-8 space-y-4">
        <h1 className="text-2xl font-black text-[var(--mahva-primary)]">تماس با پشتیبانی مهوا</h1>
        <p className="text-xs leading-6 text-[var(--mahva-muted)]">
          تیم مشاوره تخصصی پوست و پشتیبانی سفارش‌های مهوا همه‌روزه از ساعت ۹ الی ۲۱ پاسخگوی سوالات شماست.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="rounded-2xl bg-[var(--mahva-surface)] p-4 space-y-1">
            <div className="font-bold">تلفن پشتیبانی و مشاوره پوست</div>
            <div className="text-base font-black text-[var(--mahva-primary)]" dir="ltr">021 - 91000000</div>
          </div>
          <div className="rounded-2xl bg-[var(--mahva-surface)] p-4 space-y-1">
            <div className="font-bold">ایمیل ارتباط با مشتریان</div>
            <div className="text-base font-black text-[var(--mahva-primary)]" dir="ltr">support@mahva.ir</div>
          </div>
        </div>
      </div>
    </div>
  )
}
