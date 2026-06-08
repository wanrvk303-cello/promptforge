export default function LoginLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-10 h-10 mx-auto mb-4 bg-dark-surface-2 rounded-lg animate-pulse" />
          <div className="h-8 w-48 mx-auto bg-dark-surface-2 rounded animate-pulse" />
          <div className="h-4 w-32 mx-auto mt-2 bg-dark-surface-2 rounded animate-pulse" />
        </div>

        <div className="surface rounded-xl border border-dark-border p-6">
          <div className="space-y-4">
            <div>
              <div className="h-4 w-16 mb-2 bg-dark-surface-2 rounded animate-pulse" />
              <div className="h-10 bg-dark-surface-2 rounded-lg animate-pulse" />
            </div>
            <div>
              <div className="h-4 w-20 mb-2 bg-dark-surface-2 rounded animate-pulse" />
              <div className="h-10 bg-dark-surface-2 rounded-lg animate-pulse" />
            </div>
            <div className="h-10 bg-dark-surface-2 rounded-lg animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}
