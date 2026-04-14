import { StatusBadge } from './StatusBadge';

type AlertBannerProps = {
  title: string;
  message: string;
  tone?: 'normal' | 'watch' | 'action';
  className?: string;
};

export function AlertBanner({
  title,
  message,
  tone = 'watch',
  className = '',
}: AlertBannerProps) {
  return (
    <div
      className={`rounded-[24px] border px-6 py-5 ${
        tone === 'action'
          ? 'border-rose-400/14 bg-slate-800'
          : tone === 'watch'
            ? 'border-amber-300/14 bg-slate-800'
            : 'border-emerald-400/14 bg-slate-800'
      } ${className}`.trim()}
    >
      <div className="flex min-h-0 items-start justify-between gap-4 overflow-hidden">
        <div className="min-w-0 flex-1">
          <p className="text-[1.1rem] font-semibold tracking-[-0.02em] text-white">
            {title}
          </p>
          <p className="mt-3 text-[0.98rem] leading-7 text-slate-200">{message}</p>
        </div>
        <StatusBadge label={tone} tone={tone} />
      </div>
    </div>
  );
}
