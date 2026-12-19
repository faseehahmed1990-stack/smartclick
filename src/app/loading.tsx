export default function Loading() {
  return (
    <div className="container-shell py-16">
      <div className="mx-auto max-w-6xl animate-pulse space-y-6">
        <div className="h-8 w-56 rounded-lg bg-ink-100" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="h-72 rounded-3xl bg-ink-100" />
          ))}
        </div>
      </div>
    </div>
  );
}
