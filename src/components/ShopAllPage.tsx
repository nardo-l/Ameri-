import { ChevronDown } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SortOption, StoreProduct, StoreVariant } from '../types';
import { EmptyDropState } from './EmptyDropState';
import { ProductCard } from './ProductCard';
import { ProductCardSkeleton } from './ProductCardSkeleton';

interface ShopAllPageProps {
  products: StoreProduct[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelectProduct: (slug: string) => void;
  onAddToBag: (product: StoreProduct, variant: StoreVariant, quantity?: number) => void;
}

export function ShopAllPage({
  products,
  isLoading,
  error,
  onRetry,
  onSelectProduct,
  onAddToBag,
}: ShopAllPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(products.map((p) => p.category).filter(Boolean))
    );
    return ['All', ...unique];
  }, [products]);

  const newestProductIds = useMemo(() => {
    const sorted = [...products].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    return new Set(sorted.slice(0, 3).map((p) => p.id));
  }, [products]);

  const filteredAndSorted = useMemo(() => {
    const base =
      selectedCategory === 'All'
        ? [...products]
        : products.filter((p) => p.category === selectedCategory);

    switch (sortBy) {
      case 'price-asc':
        return base.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return base.sort((a, b) => b.price - a.price);
      case 'featured':
        return base;
      case 'newest':
      default:
        return base.sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
    }
  }, [products, selectedCategory, sortBy]);

  return (
    <section
      className="max-w-[1440px] mx-auto px-4 md:px-8 pt-10 pb-20 md:pt-14 md:pb-24"
      aria-labelledby="shop-all-title"
    >
      {/* Huge Heading + One-Line Description */}
      <div className="pb-6 md:pb-8 border-b border-[#D9D9D9]">
        <h1
          id="shop-all-title"
          className="text-[52px] sm:text-[64px] md:text-[76px] font-normal leading-[0.92] tracking-[-0.03em] uppercase text-[#111111]"
        >
          SHOP ALL
        </h1>
        <p className="mt-3 text-[15px] md:text-[16px] text-[#6B6B6B]">
          Heavyweight cotton essentials, technical outerwear, and everyday studio hardware.
        </p>
      </div>

      {/* Category Typographic Filter Bar */}
      {categories.length > 1 && (
        <div className="py-4 border-b border-[#D9D9D9] flex items-center gap-5 md:gap-7 overflow-x-auto">
          {categories.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`text-[12px] md:text-[13px] uppercase tracking-[0.1em] pb-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#111111] font-medium border-b border-[#111111]'
                    : 'text-[#6B6B6B] hover:text-[#111111]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      )}

      {/* Piece Count Left + Sort By Right */}
      <div className="py-4 flex items-center justify-between gap-4 border-b border-[#D9D9D9] mb-8 md:mb-10">
        <span className="text-[13px] font-medium uppercase tracking-[0.1em] text-[#111111] tabular-nums">
          {isLoading
            ? 'LOADING...'
            : `${filteredAndSorted.length} ${
                filteredAndSorted.length === 1 ? 'PIECE' : 'PIECES'
              }`}
        </span>

        <div className="relative flex items-center">
          <label htmlFor="shop-sort-select" className="sr-only">
            Sort products
          </label>
          <select
            id="shop-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="h-10 pl-3 pr-8 bg-[#FFFFFF] border border-[#D9D9D9] text-[12px] md:text-[13px] uppercase tracking-[0.08em] text-[#111111] appearance-none cursor-pointer"
          >
            <option value="featured">SORT BY: FEATURED</option>
            <option value="price-asc">SORT BY: PRICE LOW–HIGH</option>
            <option value="price-desc">SORT BY: PRICE HIGH–LOW</option>
            <option value="newest">SORT BY: NEWEST</option>
          </select>
          <ChevronDown
            size={14}
            strokeWidth={1.5}
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#111111]"
          />
        </div>
      </div>

      {/* Product Grid States */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
            <ProductCardSkeleton key={idx} />
          ))}
        </div>
      ) : error ? (
        <div className="border border-[#D9D9D9] p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-[14px] text-[#111111]">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="px-6 py-3 bg-[#111111] text-[#FFFFFF] text-[12px] font-medium uppercase tracking-[0.1em] hover:bg-[#2A2A2A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            RETRY
          </button>
        </div>
      ) : filteredAndSorted.length === 0 ? (
        <EmptyDropState />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
          {filteredAndSorted.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isNew={newestProductIds.has(product.id)}
              onSelectProduct={onSelectProduct}
              onAddToBag={onAddToBag}
            />
          ))}
        </div>
      )}
    </section>
  );
}
