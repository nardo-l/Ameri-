import { ArrowLeft, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import { TouchEvent, useEffect, useMemo, useState } from 'react';
import { fetchProductBySlug } from '../lib/storeApi';
import { StoreProduct, StoreVariant } from '../types';
import { EmptyDropState } from './EmptyDropState';
import { ProductCard } from './ProductCard';

interface ProductPageProps {
  productSlug: string;
  allProducts: StoreProduct[];
  onBack: () => void;
  onSelectProduct: (slug: string) => void;
  onAddToBag: (product: StoreProduct, variant: StoreVariant, quantity?: number) => void;
}

interface AccordionSection {
  id: string;
  title: string;
  content: string;
}

export function ProductPage({
  productSlug,
  allProducts,
  onBack,
  onSelectProduct,
  onAddToBag,
}: ProductPageProps) {
  const [product, setProduct] = useState<StoreProduct | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({
    fit: true,
  });
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadProduct() {
      setIsLoading(true);
      setError(null);
      try {
        const fetched = await fetchProductBySlug(productSlug);
        if (cancelled) return;
        setProduct(fetched);

        if (fetched) {
          const variants = fetched.variants ?? [];
          if (variants.length === 0) {
            setSelectedColor('');
            setSelectedSize('ONE SIZE');
          } else {
            const firstInStock = variants.find((v) => v.stock > 0) ?? variants[0];
            setSelectedColor(firstInStock?.color || '');
            setSelectedSize(firstInStock?.size || 'ONE SIZE');
          }
          setActiveSlide(0);
          setQuantity(1);
          setAddedFeedback(false);
        }
      } catch (err) {
        if (cancelled) return;
        console.error('Product load error:', err);
        setError("Couldn't load the store. Please try again.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadProduct();
    return () => {
      cancelled = true;
    };
  }, [productSlug, reloadNonce]);

  const effectiveVariants = useMemo<StoreVariant[]>(() => {
    if (!product) return [];
    const raw = product.variants ?? [];
    if (raw.length === 0) {
      return [
        {
          size: 'ONE SIZE',
          color: '',
          sku: product.slug || product.id,
          stock: product.stock,
        },
      ];
    }
    return raw;
  }, [product]);

  const uniqueColors = useMemo(
    () => Array.from(new Set(effectiveVariants.map((v) => v.color).filter(Boolean))),
    [effectiveVariants]
  );

  const variantsForColor = useMemo(() => {
    if (!selectedColor || uniqueColors.length === 0) return effectiveVariants;
    return effectiveVariants.filter((v) => v.color === selectedColor);
  }, [effectiveVariants, selectedColor, uniqueColors.length]);

  const isSingleSizeAccessory = useMemo(() => {
    if (!product) return false;
    if ((product.variants ?? []).length === 0) return true;
    if (variantsForColor.length === 1) {
      const sz = variantsForColor[0].size.trim().toUpperCase();
      return !sz || sz === 'ONE SIZE' || sz === 'OS';
    }
    return false;
  }, [product, variantsForColor]);

  const selectedVariant = useMemo(() => {
    if (variantsForColor.length === 0) return null;
    if (isSingleSizeAccessory) return variantsForColor[0];
    return (
      variantsForColor.find((v) => v.size === selectedSize) ??
      variantsForColor.find((v) => v.stock > 0) ??
      variantsForColor[0]
    );
  }, [variantsForColor, isSingleSizeAccessory, selectedSize]);

  const totalProductStock = useMemo(
    () => effectiveVariants.reduce((sum, v) => sum + Math.max(0, v.stock), 0),
    [effectiveVariants]
  );
  const isAllSoldOut = totalProductStock <= 0;
  const isSelectedVariantSoldOut = !selectedVariant || selectedVariant.stock <= 0;

  const images = product?.images ?? [];
  const totalSlides = Math.max(1, images.length);

  const nextSlide = () => setActiveSlide((prev) => (prev + 1) % totalSlides);
  const prevSlide = () => setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides);

  const handleTouchStart = (e: TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: TouchEvent) => {
    if (touchStartX === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX;
    if (delta < -40) {
      nextSlide();
    } else if (delta > 40) {
      prevSlide();
    }
    setTouchStartX(null);
  };

  const handleColorSelect = (color: string) => {
    setSelectedColor(color);
    const matching = effectiveVariants.filter((v) => v.color === color);
    const sameSize = matching.find((v) => v.size === selectedSize && v.stock > 0);
    const fallback = matching.find((v) => v.stock > 0) ?? matching[0];
    setSelectedSize((sameSize ?? fallback)?.size ?? '');
    setQuantity(1);
  };

  const toggleAccordion = (id: string) => {
    setOpenAccordions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAdd = () => {
    if (!product || !selectedVariant || selectedVariant.stock <= 0) return;
    onAddToBag(product, selectedVariant, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  const moreToExplore = allProducts
    .filter((p) => p.slug !== productSlug)
    .slice(0, 4);

  const accordions: AccordionSection[] = [
    {
      id: 'fit',
      title: 'SIZE & FIT',
      content:
        'Relaxed architectural streetwear proportions. Take your usual size for intended fit, or size down for a closer silhouette.',
    },
    {
      id: 'shipping',
      title: 'SHIPPING & RETURNS',
      content:
        'Orders ship within 1–3 business days from our studio warehouse. Complimentary exchanges and returns within 14 days of delivery on unworn items with original tags.',
    },
    {
      id: 'help',
      title: 'NEED HELP?',
      content:
        'Questions on sizing, fabric care, or dispatch? Email support@ameri.com with your inquiry or order reference and our team will respond within 24 hours.',
    },
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 pt-6 pb-20 md:pt-10 md:pb-24">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-[13px] font-medium uppercase tracking-[0.1em] text-[#111111] hover:opacity-65 transition-opacity mb-6 cursor-pointer"
      >
        <ArrowLeft size={15} strokeWidth={1.5} aria-hidden="true" />
        BACK TO SHOP
      </button>

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 animate-pulse">
          <div className="lg:col-span-7 aspect-square bg-[#F4F4F4]" />
          <div className="lg:col-span-5 space-y-5">
            <div className="h-4 w-24 bg-[#EBEBEB]" />
            <div className="h-10 w-3/4 bg-[#EBEBEB]" />
            <div className="h-6 w-20 bg-[#EBEBEB]" />
            <div className="h-20 w-full bg-[#EBEBEB]" />
            <div className="h-12 w-full bg-[#EBEBEB]" />
          </div>
        </div>
      ) : error ? (
        <div className="border border-[#D9D9D9] p-6 md:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-[15px] text-[#111111]">{error}</p>
          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            className="px-6 py-3 bg-[#111111] text-[#FFFFFF] text-[12px] font-medium uppercase tracking-[0.1em] hover:bg-[#2A2A2A] whitespace-nowrap cursor-pointer"
          >
            RETRY
          </button>
        </div>
      ) : !product ? (
        <div className="border border-[#D9D9D9] py-16 px-6 text-center">
          <p className="text-[16px] text-[#6B6B6B] mb-6">This piece is no longer available.</p>
          <button
            type="button"
            onClick={onBack}
            className="px-7 py-3.5 bg-[#111111] text-[#FFFFFF] text-[13px] font-medium uppercase tracking-[0.1em] hover:bg-[#2A2A2A] cursor-pointer"
          >
            RETURN TO SHOP ALL
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Swipeable Image Carousel */}
            <div className="lg:col-span-7">
              <div
                className="relative w-full aspect-square bg-[#F4F4F4] overflow-hidden select-none"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                role="region"
                aria-roledescription="carousel"
                aria-label={`${product.name} images`}
              >
                {images.length > 0 ? (
                  <div className="w-full h-full p-8 md:p-14 flex items-center justify-center">
                    <img
                      src={images[Math.min(activeSlide, images.length - 1)]}
                      alt={`${product.name} view ${activeSlide + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="w-full h-full p-8 md:p-14 flex flex-col items-center justify-center border border-[#D9D9D9] text-center">
                    <span className="text-[11px] uppercase tracking-[0.12em] text-[#6B6B6B]">
                      AMERI
                    </span>
                    <span className="mt-2 text-[18px] font-medium uppercase text-[#111111]">
                      {product.name}
                    </span>
                  </div>
                )}

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={prevSlide}
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#FFFFFF] border border-[#D9D9D9] text-[#111111] flex items-center justify-center hover:bg-[#111111] hover:text-[#FFFFFF] transition-colors cursor-pointer"
                    >
                      <ChevronLeft size={16} strokeWidth={1.5} aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={nextSlide}
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#FFFFFF] border border-[#D9D9D9] text-[#111111] flex items-center justify-center hover:bg-[#111111] hover:text-[#FFFFFF] transition-colors cursor-pointer"
                    >
                      <ChevronRight size={16} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>

              {images.length > 1 && (
                <div
                  className="grid gap-2 mt-2"
                  style={{ gridTemplateColumns: `repeat(${images.length}, minmax(0, 1fr))` }}
                >
                  {images.map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setActiveSlide(index)}
                      aria-label={`View image ${index + 1}`}
                      aria-current={activeSlide === index ? 'true' : undefined}
                      className={`h-1.5 transition-colors cursor-pointer ${
                        activeSlide === index ? 'bg-[#111111]' : 'bg-[#D9D9D9] hover:bg-[#9E9E9E]'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Right: Contiguous Purchase Module */}
            <div className="lg:col-span-5 lg:sticky lg:top-20">
              <p className="text-[12px] uppercase tracking-[0.12em] text-[#6B6B6B] mb-2">
                {product.category}
              </p>

              <h1 className="text-[32px] sm:text-[38px] md:text-[42px] font-medium leading-[1.02] tracking-[-0.02em] uppercase text-[#111111]">
                {product.name}
              </h1>

              <div className="mt-3 flex items-center gap-3 text-[20px] tabular-nums">
                <span className="text-[#111111]">${product.price}</span>
                {isAllSoldOut && (
                  <span className="text-[12px] uppercase tracking-[0.1em] text-[#6B6B6B]">
                    SOLD OUT
                  </span>
                )}
              </div>

              {product.description && (
                <p className="mt-4 text-[15px] leading-relaxed text-[#6B6B6B]">
                  {product.description}
                </p>
              )}

              {/* Colour Option Swatches */}
              {uniqueColors.length > 0 && (
                <div className="mt-7">
                  <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-[#111111] mb-2.5">
                    COLOUR: <span className="text-[#6B6B6B]">{selectedColor}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {uniqueColors.map((color) => {
                      const isSelected = selectedColor === color;
                      return (
                        <button
                          key={color}
                          type="button"
                          onClick={() => handleColorSelect(color)}
                          className={`h-10 px-4 text-[12px] uppercase tracking-[0.08em] border transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                              : 'bg-[#FFFFFF] text-[#111111] border-[#D9D9D9] hover:border-[#111111]'
                          }`}
                        >
                          {color}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Size Selector */}
              {!isSingleSizeAccessory && variantsForColor.length > 0 && (
                <div className="mt-6">
                  <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-[#111111] mb-2.5">
                    SIZE:{' '}
                    <span className="text-[#6B6B6B]">
                      {selectedSize || 'SELECT'}
                    </span>
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {variantsForColor.map((variant, idx) => {
                      const isOutOfStock = variant.stock <= 0;
                      const isSelected = selectedSize === variant.size;
                      return (
                        <button
                          key={variant.sku || `${variant.color}-${variant.size}-${idx}`}
                          type="button"
                          disabled={isOutOfStock}
                          onClick={() => {
                            setSelectedSize(variant.size);
                            setQuantity(1);
                          }}
                          className={`h-11 text-[13px] font-medium uppercase tracking-[0.08em] border transition-colors ${
                            isOutOfStock
                              ? 'bg-[#F4F4F4] text-[#9E9E9E] border-[#D9D9D9] line-through cursor-not-allowed'
                              : isSelected
                              ? 'bg-[#111111] text-[#FFFFFF] border-[#111111] cursor-pointer'
                              : 'bg-[#FFFFFF] text-[#111111] border-[#D9D9D9] hover:border-[#111111] cursor-pointer'
                          }`}
                        >
                          {variant.size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quantity Stepper + Full-Width Add to Bag */}
              <div className="mt-7 space-y-3">
                <div className="flex items-center justify-between border border-[#D9D9D9] h-12 px-2">
                  <span className="pl-2 text-[12px] uppercase tracking-[0.1em] text-[#6B6B6B]">
                    QUANTITY
                  </span>
                  <div className="flex items-center">
                    <button
                      type="button"
                      disabled={isSelectedVariantSoldOut}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="w-10 h-10 flex items-center justify-center text-[#111111] hover:bg-[#F4F4F4] disabled:opacity-40 cursor-pointer"
                    >
                      <Minus size={14} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                    <span className="w-10 text-center text-[14px] font-medium tabular-nums text-[#111111]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      disabled={
                        isSelectedVariantSoldOut ||
                        (selectedVariant ? quantity >= selectedVariant.stock : true)
                      }
                      onClick={() =>
                        setQuantity((q) =>
                          selectedVariant ? Math.min(selectedVariant.stock, q + 1) : q + 1
                        )
                      }
                      aria-label="Increase quantity"
                      className="w-10 h-10 flex items-center justify-center text-[#111111] hover:bg-[#F4F4F4] disabled:opacity-40 cursor-pointer"
                    >
                      <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isAllSoldOut || isSelectedVariantSoldOut}
                  onClick={handleAdd}
                  className={`w-full h-13 text-[13px] font-medium uppercase tracking-[0.12em] transition-colors tabular-nums ${
                    isAllSoldOut || isSelectedVariantSoldOut
                      ? 'bg-[#E5E5E5] text-[#6B6B6B] cursor-not-allowed'
                      : 'bg-[#111111] text-[#FFFFFF] hover:bg-[#2A2A2A] cursor-pointer'
                  }`}
                >
                  {isAllSoldOut || isSelectedVariantSoldOut
                    ? 'SOLD OUT'
                    : addedFeedback
                    ? 'ADDED TO BAG'
                    : `ADD TO BAG - $${product.price * quantity}`}
                </button>

                <p className="text-[12px] text-[#6B6B6B] pt-0.5">
                  Ships in 1–3 business days from our studio. Free returns within 14 days.
                </p>
              </div>

              {/* Collapsible Accordions with ▸ Arrows */}
              <div className="mt-8 border-t border-[#D9D9D9]">
                {accordions.map((section) => {
                  const isOpen = !!openAccordions[section.id];
                  return (
                    <div key={section.id} className="border-b border-[#D9D9D9]">
                      <button
                        type="button"
                        onClick={() => toggleAccordion(section.id)}
                        aria-expanded={isOpen}
                        className="w-full py-4 flex items-center justify-between text-left cursor-pointer"
                      >
                        <span className="text-[13px] font-medium uppercase tracking-[0.1em] text-[#111111]">
                          {section.title}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`text-[14px] text-[#111111] transition-transform duration-150 ${
                            isOpen ? 'rotate-90' : ''
                          }`}
                        >
                          ▸
                        </span>
                      </button>
                      {isOpen && (
                        <div className="pb-4 text-[14px] leading-relaxed text-[#6B6B6B]">
                          {section.content}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* MORE TO EXPLORE (2-Column Product Grid or Empty State) */}
          <section
            className="mt-20 md:mt-24 pt-12 border-t border-[#D9D9D9]"
            aria-labelledby="more-to-explore-heading"
          >
            <h2
              id="more-to-explore-heading"
              className="text-[40px] sm:text-[48px] md:text-[56px] font-normal leading-[0.94] tracking-[-0.03em] uppercase text-[#111111] mb-8 md:mb-10"
            >
              MORE TO EXPLORE
            </h2>

            {moreToExplore.length === 0 ? (
              <EmptyDropState />
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-12">
                {moreToExplore.map((item) => (
                  <ProductCard
                    key={item.id}
                    product={item}
                    onSelectProduct={onSelectProduct}
                    onAddToBag={onAddToBag}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
