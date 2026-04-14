import type { PropsWithChildren } from 'react';

type PanelProps = PropsWithChildren<{
  className?: string;
  tone?: 'default' | 'accent' | 'weather' | 'warning';
  padded?: boolean;
}>;

const toneClasses: Record<NonNullable<PanelProps['tone']>, string> = {
  default:
    'border-white/6 bg-slate-900 shadow-[0_10px_30px_rgba(2,6,23,0.24)]',
  accent:
    'border-white/6 bg-slate-900 shadow-[0_10px_30px_rgba(2,6,23,0.24)]',
  weather:
    'border-white/6 bg-slate-900 shadow-[0_10px_30px_rgba(2,6,23,0.24)]',
  warning:
    'border-white/6 bg-slate-900 shadow-[0_10px_30px_rgba(2,6,23,0.24)]',
};

export function Panel({
  className = '',
  tone = 'default',
  padded = true,
  children,
}: PanelProps) {
  return (
    <section
      className={`rounded-[26px] border ${toneClasses[tone]} ${padded ? 'p-6' : ''} ${className}`.trim()}
    >
      {children}
    </section>
  );
}
