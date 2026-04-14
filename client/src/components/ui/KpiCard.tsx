import { Panel } from './Panel';
import { StatusBadge } from './StatusBadge';

type KpiCardProps = {
  title: string;
  value: string;
  subtitle?: string;
  trend?: string;
  tone?: 'normal' | 'watch' | 'action';
  className?: string;
};

export function KpiCard({
  title,
  value,
  subtitle,
  trend,
  tone,
  className = '',
}: KpiCardProps) {
  return (
    <Panel
      className={`flex h-full min-h-0 flex-col rounded-[24px] bg-slate-800 px-5 py-4 ${className}`.trim()}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[0.78rem] font-semibold uppercase tracking-[0.18em] text-slate-400">
          {title}
        </p>
        {tone ? <StatusBadge label={tone} tone={tone} /> : null}
      </div>

      <div className="mt-4 min-h-0">
        <p className="text-[2.55rem] font-semibold leading-none tracking-[-0.05em] text-white xl:text-[2.8rem]">
          {value}
        </p>
        {subtitle ? (
          <p className="mt-3 text-[0.88rem] leading-5 text-slate-200">
            {subtitle}
          </p>
        ) : null}
      </div>

      {trend ? (
        <p className="mt-4 text-[0.68rem] font-medium uppercase tracking-[0.16em] text-slate-400">
          {trend}
        </p>
      ) : null}
    </Panel>
  );
}
