import type { PropsWithChildren } from 'react';
import { Panel } from '../ui/Panel';
import { SectionHeader } from '../ui/SectionHeader';

type DashboardRegionProps = PropsWithChildren<{
  label: string;
  title: string;
  aside?: string;
  className?: string;
}>;

export function DashboardRegion({
  label,
  title,
  aside,
  className = '',
  children,
}: DashboardRegionProps) {
  return (
    <Panel className={`flex min-h-0 flex-col ${className}`.trim()}>
      <SectionHeader eyebrow={label} title={title} aside={aside} />
      <div className="mt-5 flex min-h-0 flex-1 flex-col">{children}</div>
    </Panel>
  );
}
