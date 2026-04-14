import type { PropsWithChildren } from 'react';

type AppLayoutProps = PropsWithChildren<{
  title?: string;
  description?: string;
}>;

export function AppLayout({
  children,
}: AppLayoutProps) {
  return <div className="app-shell">{children}</div>;
}
