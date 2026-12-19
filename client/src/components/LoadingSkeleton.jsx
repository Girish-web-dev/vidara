const LoadingSkeleton = ({ count = 6 }) => (
  <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-4">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="animate-pulse">
        <div className="aspect-video rounded-2xl bg-neutral-200/80 dark:bg-white/[0.07]" />
        <div className="mt-3 flex gap-3">
          <div className="h-10 w-10 rounded-full bg-neutral-200 dark:bg-white/[0.07]" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-11/12 rounded-lg bg-neutral-200 dark:bg-white/[0.07]" />
            <div className="h-3 w-2/3 rounded-lg bg-neutral-200 dark:bg-white/[0.07]" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

export default LoadingSkeleton;
