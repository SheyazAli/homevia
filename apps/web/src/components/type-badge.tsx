export function TypeBadge({ type }: { type: 'sale' | 'rent' }) {
  return (
    <span
      className={`rounded-full px-5 py-1.5 text-xs font-semibold text-white ${type === 'sale' ? 'bg-bronze' : 'bg-sage'}`}
    >
      {type === 'sale' ? 'For sale' : 'For rent'}
    </span>
  );
}
