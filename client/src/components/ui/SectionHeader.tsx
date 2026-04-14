type SectionHeaderProps = {
  eyebrow?: string;
  title: string;
  aside?: string;
  className?: string;
};

export function SectionHeader({
  eyebrow = 'Section',
  title,
  aside,
  className = '',
}: SectionHeaderProps) {
  return (
    <div className={`flex items-start justify-between gap-3 ${className}`.trim()}>
      <div>
        <p className="text-[0.78rem] font-semibold uppercase tracking-[0.28em] text-slate-400">
          {eyebrow}
        </p>
        <h2 className="mt-3 text-[2rem] font-semibold tracking-[-0.03em] text-white">
          {title}
        </h2>
      </div>

      {aside ? (
        <span className="rounded-full border border-white/8 px-4 py-2 text-[0.72rem] font-medium uppercase tracking-[0.18em] text-slate-400">
          {aside}
        </span>
      ) : null}
    </div>
  );
}
