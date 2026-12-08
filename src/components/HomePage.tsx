import { useMemo } from 'react';
import { COMMUNITY_BANNER_IMAGE } from '../data/catalog';
import { AppView, StoreProduct, StoreVariant } from '../types';
import { EmptyDropState } from './EmptyDropState';
import { Hero } from './Hero';
import { ProductCard } from './ProductCard';
import { ProductCardSkeleton } from './ProductCardSkeleton';

interface HomePageProps {
  products: StoreProduct[];
  featuredProducts: StoreProduct[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onNavigate: (view: AppView) => void;
  onSelectProduct: (slug: string) => void;
  onAddToBag: (product: StoreProduct, variant: StoreVariant, quantity?: number) => void;
}

export function HomePage({
  products,
  featuredProducts,
  isLoading,
  error,
  onRetry,
  onNavigate,
  onSelectProduct,
  onAddToBag,
}: HomePageProps) {
  const shopAllPreview = products.slice(0, 8);
  const showFeaturedSection = isLoading || Boolean(error) || featuredProducts.length > 0;

  const newestProductIds = useMemo(() => {
    if (featuredProducts.length > 0) {
      return new Set(featuredProducts.map((p) => p.id));
    }
    const sorted = [...products].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    return new Set(sorted.slice(0, 3).map((p) => p.id));
  }, [featuredProducts, products]);

  return (
    <div>
      {/* 1. Full-Width Video/Campaign Hero */}
      <Hero onShopNow={() => onNavigate('shop-all')} />

      {/* 2. Featured / Latest 3 Pieces Section */}
      {showFeaturedSection && (
        <section
          className="max-w-[1440px] mx-auto px-4 md:px-8 py-14 md:py-20"
          aria-labelledby="featured-heading"
        >
          <div className="flex items-end justify-between gap-4 pb-6 md:pb-8 border-b border-[#D9D9D9] mb-8 md:mb-10">
            <h2
              id="featured-heading"
              className="text-[48px] sm:text-[56px] md:text-[64px] font-normal leading-[0.94] tracking-[-0.03em] uppercase text-[#111111]"
            >
              FEATURED
            </h2>
            {!isLoading && !error && featuredProducts.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('shop-all')}
                className="text-[13px] font-medium uppercase tracking-[0.1em] text-[#111111] underline underline-offset-4 hover:opacity-65 transition-opacity whitespace-nowrap shrink-0 pb-1 cursor-pointer"
              >
                VIEW ALL
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="flex gap-3 overflow-x-auto pb-3 snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible">
              {[0, 1, 2].map((idx) => (
                <ProductCardSkeleton
                  key={idx}
                  className="w-[74vw] min-w-[232px] max-w-[300px] shrink-0 snap-start md:w-full md:min-w-0 md:max-w-none"
                />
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
          ) : (
            <div className="flex gap-3 overflow-x-auto pb-3 snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isNew={true}
                  className="w-[74vw] min-w-[232px] max-w-[300px] shrink-0 snap-start md:w-full md:min-w-0 md:max-w-none"
                  onSelectProduct={onSelectProduct}
                  onAddToBag={onAddToBag}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* 3. Full-Width Community Banner */}
      <section
        className="relative w-full h-[60vh] min-h-[400px] max-h-[640px] bg-[#111111] overflow-hidden"
        aria-labelledby="community-banner-heading"
      >
        <img
          src={COMMUNITY_BANNER_IMAGE}
          alt="AMERI community editorial portrait outside concrete gallery"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/45" aria-hidden="true" />

        <div className="relative z-10 h-full max-w-[1440px] mx-auto px-4 md:px-8 flex flex-col items-center justify-center text-center">
          <h2
            id="community-banner-heading"
            className="text-[44px] sm:text-[56px] md:text-[72px] font-medium leading-[0.94] tracking-[-0.03em] uppercase text-white mb-6"
          >
            THE COMMUNITY
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('community')}
            className="bg-[#FFFFFF] text-[#111111] px-7 py-3.5 text-[13px] font-medium uppercase tracking-[0.12em] border border-[#FFFFFF] hover:bg-[#111111] hover:text-[#FFFFFF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            VIEW COMMUNITY
          </button>
        </div>
      </section>

      {/* 4. SHOP ALL Grid (2 cols mobile, 4 cols desktop) */}
      <section
        className="max-w-[1440px] mx-auto px-4 md:px-8 py-14 md:py-20"
        aria-labelledby="home-shop-all-heading"
      >
        <div className="flex items-end justify-between gap-4 pb-6 md:pb-8 border-b border-[#D9D9D9] mb-8 md:mb-10">
          <h2
            id="home-shop-all-heading"
            className="text-[48px] sm:text-[56px] md:text-[64px] font-normal leading-[0.94] tracking-[-0.03em] uppercase text-[#111111]"
          >
            SHOP ALL
          </h2>
          {!isLoading && !error && products.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('shop-all')}
              className="text-[13px] font-medium uppercase tracking-[0.1em] text-[#111111] underline underline-offset-4 hover:opacity-65 transition-opacity whitespace-nowrap shrink-0 pb-1 cursor-pointer tabular-nums"
            >
              ALL {products.length} {products.length === 1 ? 'PIECE' : 'PIECES'}
            </button>
          )}
        </div>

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
        ) : shopAllPreview.length === 0 ? (
          <EmptyDropState />
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
              {shopAllPreview.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isNew={newestProductIds.has(product.id)}
                  onSelectProduct={onSelectProduct}
                  onAddToBag={onAddToBag}
                />
              ))}
            </div>

            <div className="mt-12 md:mt-16 flex justify-center">
              <button
                type="button"
                onClick={() => onNavigate('shop-all')}
                className="w-full sm:w-auto min-w-[240px] px-8 py-4 bg-[#111111] text-[#FFFFFF] text-[13px] font-medium uppercase tracking-[0.12em] hover:bg-[#2A2A2A] transition-colors whitespace-nowrap tabular-nums cursor-pointer"
              >
                VIEW ALL {products.length} {products.length === 1 ? 'PIECE' : 'PIECES'}
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
