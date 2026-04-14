import { LastUpdatedLabel } from '../ui/LastUpdatedLabel';
import { Panel } from '../ui/Panel';
import { StatusBadge } from '../ui/StatusBadge';

type DashboardTopBarProps = {
  dateLabel: string;
  timeLabel: string;
  operationsStatus: string;
  statusMessage: string;
  sourceHealthLabel?: string;
  sourceHealthValue?: string;
  sourceHealthUpdatedValue?: string;
  sourceHealthUpdatedTone?: 'default' | 'normal' | 'watch' | 'action';
};

export function DashboardTopBar({
  dateLabel,
  timeLabel,
  operationsStatus,
  statusMessage,
  sourceHealthLabel = 'Source Health',
  sourceHealthValue = 'Awaiting summary',
  sourceHealthUpdatedValue = 'Waiting for sync',
  sourceHealthUpdatedTone = 'default',
}: DashboardTopBarProps) {
  return (
    <Panel
      tone="accent"
      className="grid min-h-0 grid-cols-[minmax(300px,0.82fr)_minmax(0,1.45fr)_minmax(250px,0.72fr)] items-stretch gap-5 overflow-hidden px-6 py-5 xl:px-7 xl:py-6"
    >
      <Panel className="min-h-0 rounded-[24px] bg-slate-800 px-6 py-5">
        <p className="text-[1.18rem] font-medium uppercase tracking-[0.12em] text-slate-300">
          {dateLabel}
        </p>
        <p className="mt-3 text-[3.35rem] font-semibold leading-none tracking-[-0.06em] text-white xl:text-[3.6rem]">
          {timeLabel}
        </p>
      </Panel>

      <div className="flex min-h-0 flex-col justify-center overflow-hidden rounded-[24px] border border-white/6 bg-slate-800 px-7 py-6 xl:px-8">
        <p className="text-[2.85rem] font-semibold leading-none tracking-[-0.06em] text-white xl:text-[3.1rem]">
          {operationsStatus}
        </p>
        <p className="mt-5 max-w-4xl text-[1.12rem] leading-8 text-slate-200 xl:text-[1.18rem]">
          {statusMessage}
        </p>
      </div>

      <div className="grid min-h-0">
        <Panel className="flex min-h-0 flex-col justify-center rounded-[24px] bg-slate-800 px-6 py-5">
          <p className="text-[0.78rem] font-semibold uppercase tracking-[0.18em] text-slate-400">
            {sourceHealthLabel}
          </p>
          <p className="mt-4 text-[1.24rem] font-semibold tracking-[-0.02em] text-white">
            {sourceHealthValue}
          </p>
          <LastUpdatedLabel
            className="mt-3"
            value={sourceHealthUpdatedValue}
            tone={sourceHealthUpdatedTone}
          />
        </Panel>
      </div>
    </Panel>
  );
}
