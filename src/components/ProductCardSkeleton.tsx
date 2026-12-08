interface ProductCardSkeletonProps {
  className?: string;
}

export function ProductCardSkeleton({ className = 'w-full' }: ProductCardSkeletonProps) {
  return (
    <div
      className={`ameri-product-card relative aspect-[4/5] overflow-hidden bg-[#E8E8E8] animate-pulse ${className}`}
      aria-hidden="true"
    >
      {/* Top-left pill skeleton */}
      <div className="ameri-product-card-pill absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 h-5 sm:h-6 w-14 sm:w-16 bg-white/75" />

      {/* Bottom overlay skeleton */}
      <div className="absolute inset-x-0 bottom-0 px-2.5 pb-2.5 pt-8 sm:px-4 sm:pb-3.5 sm:pt-10 bg-gradient-to-t from-black/25 via-black/10 to-transparent">
        <div className="flex items-end justify-between gap-2 sm:gap-3">
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="h-4 sm:h-5 w-12 sm:w-16 bg-white/45" />
            <div className="h-3 sm:h-3.5 w-3/4 bg-white/35" />
            <div className="h-2.5 sm:h-3 w-1/2 bg-white/25" />
          </div>

          <div className="shrink-0 border-l border-white/25 pl-2 sm:pl-3 space-y-1.5">
            <div className="h-2.5 sm:h-3 w-10 sm:w-12 bg-white/35" />
            <div className="h-2.5 sm:h-3 w-11 sm:w-14 bg-white/30" />
          </div>
        </div>

        <div className="my-1.5 sm:my-2.5 border-t border-white/25" />

        <div className="flex items-center justify-between gap-2">
          <div className="h-2.5 sm:h-3 w-16 sm:w-24 bg-white/30" />
          <div className="ameri-product-card-pill h-5 sm:h-7 w-16 sm:w-22 bg-white/60 shrink-0" />
        </div>
      </div>
    </div>
  );
}
