type StatusTone = 'normal' | 'watch' | 'action';

type StatusBadgeProps = {
  label: string;
  tone?: StatusTone;
  className?: string;
};

const toneClasses: Record<StatusTone, string> = {
  normal: 'border-emerald-400/18 bg-emerald-500/10 text-emerald-200',
  watch: 'border-amber-300/18 bg-amber-400/10 text-amber-100',
  action: 'border-rose-400/18 bg-rose-500/12 text-rose-100',
};

export function StatusBadge({
  label,
  tone = 'normal',
  className = '',
}: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-4 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.18em] ${toneClasses[tone]} ${className}`.trim()}
    >
      {label}
    </span>
  );
}
