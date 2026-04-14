type SummaryPlaceholderTileProps = {
  label: string;
  value: string;
  detail: string;
};

export function SummaryPlaceholderTile({
  label,
  value,
  detail,
}: SummaryPlaceholderTileProps) {
  return (
    <article className="flex min-h-0 flex-col overflow-hidden rounded-[24px] border border-white/8 bg-slate-950/72 px-5 py-4">
      <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500">
        {label}
      </p>
      <p className="mt-3 text-[1.65rem] font-semibold tracking-[-0.04em] text-white xl:text-[1.8rem]">
        {value}
      </p>
      <p className="mt-2 text-[0.9rem] leading-6 text-slate-400">{detail}</p>
    </article>
  );
}
