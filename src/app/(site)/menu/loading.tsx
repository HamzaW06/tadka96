export default function MenuLoading() {
  return (
    <div className="min-h-screen pt-16 md:pt-20" aria-busy="true" aria-label="Loading menu">
      <div className="py-10 px-4 sm:px-6 text-center max-w-3xl mx-auto">
        <div className="h-4 w-20 bg-white/10 rounded mx-auto mb-4 animate-pulse" />
        <div className="h-10 w-48 bg-white/10 rounded mx-auto mb-3 animate-pulse" />
        <div className="h-4 w-72 bg-white/10 rounded mx-auto animate-pulse" />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="bg-card-bg rounded-2xl overflow-hidden border border-white/5 animate-pulse">
            <div className="aspect-video bg-white/5" />
            <div className="p-4">
              <div className="h-4 bg-white/10 rounded mb-2" />
              <div className="h-3 bg-white/10 rounded w-3/4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
