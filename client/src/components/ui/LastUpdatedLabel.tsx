type LastUpdatedLabelProps = {
  label?: string;
  value: string;
  tone?: 'default' | 'normal' | 'watch' | 'action';
  className?: string;
};

const toneClasses: Record<NonNullable<LastUpdatedLabelProps['tone']>, string> = {
  default: 'text-slate-500',
  normal: 'text-emerald-300/80',
  watch: 'text-amber-200/80',
  action: 'text-rose-200/80',
};

export function LastUpdatedLabel({
  label = 'Last updated',
  value,
  tone = 'default',
  className = '',
}: LastUpdatedLabelProps) {
  return (
    <p
      className={`text-[0.72rem] font-medium uppercase tracking-[0.2em] ${toneClasses[tone]} ${className}`.trim()}
    >
      {label}: <span className="text-slate-200">{value}</span>
    </p>
  );
}
