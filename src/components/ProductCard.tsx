import { ChevronDown } from 'lucide-react';
import { useMemo, useState } from 'react';
import { StoreProduct, StoreVariant } from '../types';

interface ProductCardProps {
  product: StoreProduct;
  onSelectProduct: (slug: string) => void;
  onAddToBag: (product: StoreProduct, variant: StoreVariant, quantity?: number) => void;
}

export function ProductCard({
  product,
  onSelectProduct,
  onAddToBag,
}: ProductCardProps) {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [sizeError, setSizeError] = useState<boolean>(false);
  const [justAdded, setJustAdded] = useState<boolean>(false);
  const [imgError, setImgError] = useState<boolean>(false);

  const variants = product.variants ?? [];
  const primaryImage = product.images[0] ?? null;

  // Treat empty variants as one-size using the product's own stock
  const isSingleSizeAccessory = useMemo(() => {
    if (variants.length === 0) return true;
    if (variants.length === 1) {
      const sz = variants[0].size.trim().toUpperCase();
      return !sz || sz === 'ONE SIZE' || sz === 'OS';
    }
    return false;
  }, [variants]);

  const totalStock = useMemo(() => {
    if (variants.length === 0) {
      return Math.max(0, product.stock);
    }
    return variants.reduce((sum, v) => sum + Math.max(0, v.stock), 0);
  }, [variants, product.stock]);

  const isAllSoldOut = totalStock <= 0;

  // Unique sizes in variant order with aggregated stock across colors
  const sizeOptions = useMemo(() => {
    const map = new Map<
      string,
      { size: string; totalStock: number; firstInStockVariant: StoreVariant | null }
    >();
    for (const variant of variants) {
      const label = variant.size || 'ONE SIZE';
      const existing = map.get(label);
      const stock = Math.max(0, variant.stock);
      if (!existing) {
        map.set(label, {
          size: label,
          totalStock: stock,
          firstInStockVariant: stock > 0 ? variant : null,
        });
      } else {
        existing.totalStock += stock;
        if (!existing.firstInStockVariant && stock > 0) {
          existing.firstInStockVariant = variant;
        }
      }
    }
    return Array.from(map.values());
  }, [variants]);

  const handleAddClick = () => {
    if (isAllSoldOut) return;

    if (isSingleSizeAccessory) {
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
      return;
    }

    if (!selectedSize) {
      setSizeError(true);
      return;
    }

    const chosenOption = sizeOptions.find((opt) => opt.size === selectedSize);
    if (!chosenOption || !chosenOption.firstInStockVariant) {
      setSizeError(true);
      return;
    }

    onAddToBag(product, chosenOption.firstInStockVariant, 1);
    setSizeError(false);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="flex flex-col h-full">
      {/* Studio Product Image Surface */}
      <button
        type="button"
        onClick={() => onSelectProduct(product.slug)}
        className="group relative w-full aspect-square bg-[#F4F4F4] p-5 sm:p-6 md:p-8 overflow-hidden block text-left cursor-pointer"
        aria-label={`View ${product.name}`}
      >
        {primaryImage && !imgError ? (
          <img
            src={primaryImage}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`w-full h-full object-contain transition-transform duration-200 group-hover:scale-[1.03] ${
              isAllSoldOut ? 'opacity-65' : ''
            }`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center border border-[#D9D9D9] bg-[#F4F4F4] p-4 text-center">
            <span className="text-[11px] uppercase tracking-[0.12em] text-[#6B6B6B]">
              AMERI
            </span>
            <span className="mt-1 text-[13px] font-medium uppercase text-[#111111]">
              {product.name}
            </span>
          </div>
        )}
      </button>

      {/* Product Info */}
      <div className="pt-3 pb-3 flex-1 flex flex-col justify-between">
        <div>
          <button
            type="button"
            onClick={() => onSelectProduct(product.slug)}
            className="text-left text-[15px] sm:text-[16px] font-medium leading-[1.3] text-[#111111] hover:underline underline-offset-4 cursor-pointer"
          >
            {product.name}
          </button>

          <div className="mt-1 flex items-center gap-2 text-[15px] sm:text-[16px] tabular-nums">
            <span className="text-[#6B6B6B]">${product.price}</span>
            {isAllSoldOut && (
              <span className="text-[11px] uppercase tracking-[0.1em] text-[#6B6B6B]">
                · SOLD OUT
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Action Row: Size Selector + ADD (or Single ADD TO BAG / SOLD OUT) */}
      <div>
        {isSingleSizeAccessory ? (
          <button
            type="button"
            disabled={isAllSoldOut}
            onClick={handleAddClick}
            className={`w-full h-11 px-4 text-[12px] sm:text-[13px] font-medium uppercase tracking-[0.1em] transition-colors whitespace-nowrap ${
              isAllSoldOut
                ? 'bg-[#E5E5E5] text-[#6B6B6B] cursor-not-allowed'
                : 'bg-[#111111] text-[#FFFFFF] hover:bg-[#2A2A2A] cursor-pointer'
            }`}
          >
            {isAllSoldOut ? 'SOLD OUT' : justAdded ? 'ADDED TO BAG' : 'ADD TO BAG'}
          </button>
        ) : (
          <div className="grid grid-cols-[1fr_auto] gap-0">
            <div className="relative">
              <select
                value={selectedSize}
                disabled={isAllSoldOut}
                onChange={(e) => {
                  setSelectedSize(e.target.value);
                  setSizeError(false);
                }}
                aria-label={`Select size for ${product.name}`}
                className={`w-full h-11 pl-3 pr-7 bg-[#FFFFFF] text-[12px] sm:text-[13px] uppercase tracking-[0.06em] border appearance-none ${
                  isAllSoldOut
                    ? 'border-[#D9D9D9] text-[#6B6B6B] bg-[#F4F4F4] cursor-not-allowed'
                    : sizeError
                    ? 'border-[#111111] bg-[#F4F4F4] text-[#111111] cursor-pointer'
                    : 'border-[#D9D9D9] text-[#111111] cursor-pointer'
                }`}
              >
                <option value="">{isAllSoldOut ? 'SOLD OUT' : 'SELECT SIZE'}</option>
                {sizeOptions.map((opt) => (
                  <option
                    key={opt.size}
                    value={opt.size}
                    disabled={opt.totalStock <= 0}
                  >
                    {opt.totalStock <= 0
                      ? `SIZE: ${opt.size} — SOLD OUT`
                      : `SIZE: ${opt.size}`}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                strokeWidth={1.5}
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#111111]"
              />
            </div>

            <button
              type="button"
              disabled={isAllSoldOut}
              onClick={handleAddClick}
              className={`h-11 px-4 sm:px-5 text-[12px] sm:text-[13px] font-medium uppercase tracking-[0.1em] transition-colors whitespace-nowrap shrink-0 ${
                isAllSoldOut
                  ? 'bg-[#E5E5E5] text-[#6B6B6B] cursor-not-allowed'
                  : 'bg-[#111111] text-[#FFFFFF] hover:bg-[#2A2A2A] cursor-pointer'
              }`}
            >
              {isAllSoldOut ? 'SOLD OUT' : justAdded ? 'ADDED' : 'ADD'}
            </button>
          </div>
        )}

        {/* Inline Size Prompt */}
        {sizeError && !isAllSoldOut && (
          <p
            role="alert"
            className="mt-1.5 text-[11px] uppercase tracking-[0.08em] text-[#111111]"
          >
            Please select a size first
          </p>
        )}
      </div>
    </article>
  );
}
