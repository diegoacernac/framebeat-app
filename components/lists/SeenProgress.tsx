// "3 de 11 vistas" con su barra
export function SeenProgress({ items }: { items: { seen: boolean }[] }) {
  if (items.length === 0) return <p className="text-sm">Todavía no tiene títulos</p>;
  const seenCount = items.filter((item) => item.seen).length;

  return (
    <div className="space-y-2">
      <p className="text-sm">{`${seenCount} de ${items.length} vistas`}</p>
      <div className="h-1.5 bg-white/25">
        <div
          className="h-full bg-primary transition-[width] duration-500"
          style={{ width: `${(seenCount / items.length) * 100}%` }}
        />
      </div>
    </div>
  );
}
