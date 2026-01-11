export function ProgressBar({ progress}: { progress: number }) {
  return (
    <div className="w-full bg-gray-300 rounded-full h-4">
      <div
        className="bg-blue-500 h-4 rounded-full transition-all duration-500 ease-out"
        style={{ width: `${progress.toString()}%` }}
        role="progressbar"
      >
      </div>
    </div>
  )
}
