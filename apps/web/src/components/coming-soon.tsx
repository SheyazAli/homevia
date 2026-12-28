export function ComingSoon({ title }: { title: string }) {
  return (
    <div className="py-24 text-center">
      <h1 className="text-4xl font-semibold">{title}</h1>
      <p className="mt-3 text-muted">This page is coming soon.</p>
    </div>
  );
}
