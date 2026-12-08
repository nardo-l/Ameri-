import { AlertCircle, Ban, Check, Plus, Shirt, Tag } from 'lucide-react';
import { MouseEvent, useMemo, useState } from 'react';
import { StoreProduct, StoreVariant } from '../types';

interface ProductCardProps {
  product: StoreProduct;
  onSelectProduct: (slug: string) => void;
  onAddToBag: (product: StoreProduct, variant: StoreVariant, quantity?: number) => void;
  isNew?: boolean;
  className?: string;
}

function formatRelativeAdded(createdAt: string): string {
  const timestamp = Date.parse(createdAt);
  if (Number.isNaN(timestamp)) {
    return 'Added recently';
  }

  const diffMs = Math.max(0, Date.now() - timestamp);
  const diffMinutes = Math.floor(diffMs / 60000);
  if (diffMinutes < 60) {
    return 'Added just now';
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `Added ${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) {
    return `Added ${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
  }

  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) {
    return `Added ${diffMonths} ${diffMonths === 1 ? 'month' : 'months'} ago`;
  }

  const diffYears = Math.floor(diffDays / 365);
  return `Added ${diffYears} ${diffYears === 1 ? 'year' : 'years'} ago`;
}

export function ProductCard({
  product,
  onSelectProduct,
  onAddToBag,
  isNew = false,
  className = 'w-full',
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);
  const [primaryImgError, setPrimaryImgError] = useState(false);
  const [secondaryImgError, setSecondaryImgError] = useState(false);

  const variants = product.variants ?? [];
  const primaryImage = product.images[0] ?? null;
  const secondaryImage = product.images[1] ?? null;

  const totalStock = useMemo(() => {
    if (variants.length === 0) {
      return Math.max(0, product.stock);
    }
    return variants.reduce((sum, v) => sum + Math.max(0, v.stock), 0);
  }, [variants, product.stock]);

  const availableSizesCount = useMemo(() => {
    if (variants.length === 0) return 0;
    const available = new Set<string>();
    for (const variant of variants) {
      if (Math.max(0, variant.stock) > 0) {
        available.add((variant.size || 'ONE SIZE').trim());
      }
    }
    return available.size;
  }, [variants]);

  const isAllSoldOut = totalStock <= 0;

  const badge = useMemo(() => {
    if (isAllSoldOut) {
      return {
        label: 'Sold out',
        variant: 'sold-out' as const,
      };
    }
    if (totalStock >= 1 && totalStock <= 5) {
      return {
        label: 'Low stock',
        variant: 'low-stock' as const,
      };
    }
    if (isNew) {
      return {
        label: 'New',
        variant: 'new' as const,
      };
    }
    return null;
  }, [isAllSoldOut, totalStock, isNew]);

  const relativeAdded = useMemo(
    () => formatRelativeAdded(product.created_at),
    [product.created_at]
  );

  const handleAddToBag = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (isAllSoldOut) return;

    const targetVariant: StoreVariant | undefined =
      variants.length === 0
        ? {
            size: 'ONE SIZE',
            color: '',
            sku: product.slug || product.id,
            stock: product.stock,
          }
        : variants.find((v) => v.stock > 0);

    if (!targetVariant || targetVariant.stock <= 0) return;

    onAddToBag(product, targetVariant, 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      className={`ameri-product-card group relative aspect-[4/5] overflow-hidden bg-[#1A1A1A] select-none ${className}`}
    >
      {/* Full-bleed card navigation trigger */}
      <button
        type="button"
        onClick={() => onSelectProduct(product.slug)}
        aria-label={`View ${product.name} — $${product.price}`}
        className="absolute inset-0 z-10 w-full h-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-white"
      />

      {/* Full-bleed Product Photography */}
      {primaryImage && !primaryImgError ? (
        <>
          <img
            src={primaryImage}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={() => setPrimaryImgError(true)}
            className={`ameri-product-card-img absolute inset-0 w-full h-full object-cover object-center ${
              isAllSoldOut ? 'opacity-75' : ''
            }`}
          />
          {secondaryImage && !secondaryImgError && (
            <img
              src={secondaryImage}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={() => setSecondaryImgError(true)}
              className={`ameri-product-card-img ameri-product-card-secondary hidden md:block absolute inset-0 w-full h-full object-cover object-center ${
                isAllSoldOut ? 'opacity-75' : ''
              }`}
            />
          )}
        </>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#242424] p-4 text-center">
          <span className="text-[10px] uppercase tracking-[0.14em] text-white/60">
            AMERI
          </span>
          <span className="mt-1 text-[13px] font-medium uppercase text-white/90 line-clamp-2">
            {product.name}
          </span>
        </div>
      )}

      {/* Top-Left Status Pill Badge */}
      {badge && (
        <div
          className={`ameri-product-card-pill pointer-events-none absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 z-20 inline-flex items-center gap-1 sm:gap-1.5 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-[11px] font-medium leading-none tracking-[0.01em] ${
            badge.variant === 'sold-out'
              ? 'bg-[#D4D4D4] text-[#262626]'
              : 'bg-white text-[#111111]'
          }`}
        >
          {badge.variant === 'sold-out' ? (
            <Ban size={11} strokeWidth={2} aria-hidden="true" className="shrink-0" />
          ) : badge.variant === 'low-stock' ? (
            <AlertCircle size={11} strokeWidth={2} aria-hidden="true" className="shrink-0" />
          ) : (
            <Tag size={11} strokeWidth={2} aria-hidden="true" className="shrink-0" />
          )}
          <span className="whitespace-nowrap">{badge.label}</span>
        </div>
      )}

      {/* Progressive Backdrop Blur + Near-Black Gradient Overlay */}
      <div
        aria-hidden="true"
        className="ameri-card-blur pointer-events-none absolute inset-x-0 bottom-0 z-10"
      />
      <div
        aria-hidden="true"
        className="ameri-card-scrim pointer-events-none absolute inset-x-0 bottom-0 z-10"
      />

      {/* Bottom Overlay Content */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-2.5 pb-2.5 pt-4 sm:px-4 sm:pb-3.5 sm:pt-5 text-white">
        <div className="flex items-end justify-between gap-2 sm:gap-3">
          {/* Price + Product Name + Category */}
          <div className="min-w-0 flex-1">
            <p className="text-[15px] sm:text-[19px] md:text-[21px] font-bold leading-none tracking-[-0.02em] text-white tabular-nums">
              ${product.price}
            </p>
            <h3 className="mt-1 sm:mt-1.5 text-[11px] sm:text-[13px] md:text-[14px] font-medium leading-tight text-white/80 truncate">
              {product.name}
            </h3>
            <p className="mt-0.5 text-[9.5px] sm:text-[11px] leading-tight text-white/70 truncate">
              {product.category}
            </p>
          </div>

          {/* Right Stats Column */}
          <div className="shrink-0 border-l border-white/20 pl-2 sm:pl-3 flex flex-col gap-0.5 text-[9.5px] sm:text-[11px] leading-tight tabular-nums">
            {variants.length > 0 && (
              <div className="flex items-center gap-1 text-white/90 whitespace-nowrap">
                <Shirt
                  size={11}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="shrink-0 text-white/80"
                />
                <span className="font-semibold text-white">{availableSizesCount}</span>
                <span className="text-white/75">Sizes</span>
              </div>
            )}
            <div className="flex items-center gap-1 text-white/90 whitespace-nowrap">
              <span className="font-semibold text-white">{totalStock}</span>
              <span className="text-white/75">In stock</span>
            </div>
          </div>
        </div>

        {/* Hairline Divider */}
        <div className="my-1.5 sm:my-2.5 border-t border-white/20" />

        {/* Footer Row: Relative Time + Add to Bag Pill Button */}
        <div className="flex items-center justify-between gap-1.5 sm:gap-2">
          <span className="min-w-0 flex-1 truncate text-[9px] sm:text-[11px] leading-none text-white/75">
            {relativeAdded}
          </span>

          <button
            type="button"
            disabled={isAllSoldOut}
            onClick={handleAddToBag}
            aria-label={
              isAllSoldOut
                ? `${product.name} is sold out`
                : `Add ${product.name} to bag`
            }
            className={`ameri-product-card-pill pointer-events-auto relative z-30 inline-flex items-center gap-1 px-2 py-1 sm:px-3 sm:py-1.5 text-[9.5px] sm:text-[11px] font-medium leading-none whitespace-nowrap shrink-0 transition-colors ${
              isAllSoldOut
                ? 'bg-[#D4D4D4]/80 text-[#3F3F3F] cursor-not-allowed'
                : 'bg-white text-[#111111] hover:bg-white/90 cursor-pointer'
            }`}
          >
            {justAdded ? (
              <Check size={11} strokeWidth={2.25} aria-hidden="true" className="shrink-0" />
            ) : (
              <Plus size={11} strokeWidth={2.25} aria-hidden="true" className="shrink-0" />
            )}
            <span>{justAdded ? 'Added' : 'Add to bag'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
