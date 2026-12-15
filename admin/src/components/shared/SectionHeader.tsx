type SectionHeaderProps = {
  title: string
  hint?: string
  onSeeAll?: () => void
}

/* تیتر سکشن: عنوان + توضیح + «مشاهده همه» */
export function SectionHeader({ title, hint, onSeeAll }: SectionHeaderProps) {
  return (
    <div className="mb-4 mt-8 flex items-baseline gap-3">
      <h2 className="text-[16.5px] font-extrabold">{title}</h2>
      {hint && <span className="text-[11px] text-grey-4">{hint}</span>}
      <a
        onClick={onSeeAll}
        className="ms-auto cursor-pointer text-[12px] text-[#ff8d8d] hover:underline"
      >
        مشاهده همه ←
      </a>
    </div>
  )
}
