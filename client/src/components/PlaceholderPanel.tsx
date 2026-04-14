type PlaceholderPanelProps = {
  eyebrow?: string;
  title: string;
  description: string;
};

export function PlaceholderPanel({
  eyebrow = 'Placeholder',
  title,
  description,
}: PlaceholderPanelProps) {
  return (
    <section className="rounded-3xl border border-white/10 bg-slate-900/65 p-5 shadow-[0_24px_80px_rgba(2,6,23,0.45)] backdrop-blur">
      <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300/80">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white">
        {title}
      </h2>
      <p className="mt-3 max-w-sm text-sm leading-6 text-slate-300">
        {description}
      </p>
    </section>
  );
}
