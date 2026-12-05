type PlaceholderPanelProps = {
  eyebrow: string;
  title: string;
  description: string;
  willManage: string[];
};

/**
 * Interim panel for admin sections whose editors land in a later milestone.
 * It states exactly what the section will manage so scope stays visible.
 */
export function PlaceholderPanel({
  eyebrow,
  title,
  description,
  willManage,
}: PlaceholderPanelProps) {
  return (
    <div>
      <p className="eyebrow mb-2">{eyebrow}</p>
      <h1 className="text-3xl">{title}</h1>
      <p className="mt-2 max-w-xl text-sm text-text-soft">{description}</p>

      <div className="mt-8 border border-border p-6">
        <p className="text-xs uppercase tracking-[0.16em] text-muted">
          Bu ekrandan yönetilecek
        </p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {willManage.map((item) => (
            <li key={item} className="text-sm text-text-soft">
              — {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
