export default function QuestionsLoading() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="h-8 w-48 bg-dark-surface-2 rounded animate-pulse" />
        <div className="h-10 w-32 bg-dark-surface-2 rounded-lg animate-pulse" />
      </div>

      <div className="flex gap-4 mb-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-6 w-16 bg-dark-surface-2 rounded animate-pulse" />
        ))}
      </div>

      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="surface rounded-xl border border-dark-border p-4">
            <div className="flex gap-4">
              <div className="flex flex-col items-center gap-1">
                <div className="w-8 h-8 bg-dark-surface-2 rounded-lg animate-pulse" />
                <div className="w-6 h-4 bg-dark-surface-2 rounded animate-pulse" />
                <div className="w-8 h-8 bg-dark-surface-2 rounded-lg animate-pulse" />
              </div>
              <div className="flex-1 space-y-3">
                <div className="h-5 w-3/4 bg-dark-surface-2 rounded animate-pulse" />
                <div className="h-4 w-full bg-dark-surface-2 rounded animate-pulse" />
                <div className="h-4 w-2/3 bg-dark-surface-2 rounded animate-pulse" />
                <div className="flex gap-2">
                  <div className="h-5 w-16 bg-dark-surface-2 rounded-md animate-pulse" />
                  <div className="h-5 w-20 bg-dark-surface-2 rounded-md animate-pulse" />
                  <div className="h-5 w-14 bg-dark-surface-2 rounded-md animate-pulse" />
                </div>
                <div className="flex gap-4">
                  <div className="h-3 w-20 bg-dark-surface-2 rounded animate-pulse" />
                  <div className="h-3 w-16 bg-dark-surface-2 rounded animate-pulse" />
                  <div className="h-3 w-12 bg-dark-surface-2 rounded animate-pulse" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
