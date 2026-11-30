export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col h-full animate-pulse" aria-hidden="true">
      <div className="w-full aspect-square bg-[#F4F4F4]" />
      <div className="pt-3 pb-3 space-y-2">
        <div className="h-4 w-3/4 bg-[#EBEBEB]" />
        <div className="h-4 w-1/4 bg-[#EBEBEB]" />
      </div>
      <div className="h-11 w-full bg-[#EBEBEB]" />
    </div>
  );
}
