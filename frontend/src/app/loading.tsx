export default function Loading() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="w-12 h-12 mx-auto mb-4 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        <p className="text-dark-text-secondary text-sm">Loading...</p>
      </div>
    </div>
  );
}
