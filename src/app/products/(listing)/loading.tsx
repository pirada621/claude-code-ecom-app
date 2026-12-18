export default function ProductsLoading() {
  return (
    <section className="container-page py-10 lg:py-14">
      <div className="h-9 w-48 animate-pulse rounded-md bg-muted" />

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="h-11 w-full max-w-md animate-pulse rounded-md bg-muted" />
        <div className="h-9 w-64 animate-pulse rounded-full bg-muted" />
      </div>

      <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 12 }).map((_, index) => (
          <div key={index} className="flex flex-col gap-3">
            <div className="aspect-square animate-pulse rounded-xl bg-muted" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
            <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
    </section>
  );
}
