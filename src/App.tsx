/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AccountDrawer } from './components/AccountDrawer';
import { AnnouncementBar } from './components/AnnouncementBar';
import { CartDrawer } from './components/CartDrawer';
import { CommunityPage } from './components/CommunityPage';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { NavDrawer } from './components/NavDrawer';
import { ProductPage } from './components/ProductPage';
import { ShopAllPage } from './components/ShopAllPage';
import { FALLBACK_WHATSAPP_NUMBER } from './data/catalog';
import {
  fetchActiveProducts,
  fetchFeaturedProducts,
  fetchWhatsappNumber,
} from './lib/storeApi';
import {
  AccountSection,
  AppView,
  CartItem,
  StoreProduct,
  StoreVariant,
} from './types';

const CART_STORAGE_KEY = 'ameri_bag_v3';

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [selectedProductSlug, setSelectedProductSlug] = useState<string>('');
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [accountSection, setAccountSection] = useState<AccountSection>('orders');

  const [whatsappNumber, setWhatsappNumber] = useState<string>(FALLBACK_WHATSAPP_NUMBER);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<StoreProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved) as CartItem[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const loadStoreData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [activeProducts, latestFeatured, fetchedWhatsapp] = await Promise.all([
        fetchActiveProducts(),
        fetchFeaturedProducts(),
        fetchWhatsappNumber(),
      ]);
      setProducts(activeProducts);
      setFeaturedProducts(latestFeatured);
      setWhatsappNumber(fetchedWhatsapp);
    } catch (err) {
      console.error('Store load failed:', err);
      setLoadError("Couldn't load the store. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStoreData();
  }, [loadStoreData]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsNavOpen(false);
        setIsCartOpen(false);
        setIsAccountOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const bagCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const navigateTo = (nextView: AppView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleSelectProduct = (slug: string) => {
    setSelectedProductSlug(slug);
    setView('product');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleAddToBag = (
    product: StoreProduct,
    variant: StoreVariant,
    quantity = 1
  ) => {
    if (variant.stock <= 0) return;

    const color = variant.color || '';
    const size = variant.size || 'ONE SIZE';
    const key = `${product.id}__${color}__${size}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        const nextQty = Math.min(variant.stock, existing.quantity + quantity);
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: nextQty } : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          productSlug: product.slug,
          productName: product.name,
          sku: variant.sku || '',
          size,
          color,
          unitPrice: product.price,
          quantity: Math.min(variant.stock, quantity),
          maxStock: variant.stock,
          image: product.images[0] ?? null,
        },
      ];
    });
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.key !== key) return item;
          const nextQty = Math.min(item.maxStock, item.quantity + delta);
          return { ...item, quantity: nextQty };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const openAccount = (section: AccountSection = 'orders') => {
    setAccountSection(section);
    setIsAccountOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#111111]">
      {/* 1. Scrolling Announcement Bar */}
      <AnnouncementBar />

      {/* 2. Sticky Minimalist Header */}
      <Header
        bagCount={bagCount}
        onOpenMenu={() => setIsNavOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAccount={() => openAccount('orders')}
        onNavigate={navigateTo}
      />

      {/* Active Storefront View */}
      <main className="flex-1">
        {view === 'home' && (
          <HomePage
            products={products}
            featuredProducts={featuredProducts}
            isLoading={isLoading}
            error={loadError}
            onRetry={loadStoreData}
            onNavigate={navigateTo}
            onSelectProduct={handleSelectProduct}
            onAddToBag={handleAddToBag}
          />
        )}

        {view === 'shop-all' && (
          <ShopAllPage
            products={products}
            isLoading={isLoading}
            error={loadError}
            onRetry={loadStoreData}
            onSelectProduct={handleSelectProduct}
            onAddToBag={handleAddToBag}
          />
        )}

        {view === 'product' && (
          <ProductPage
            productSlug={selectedProductSlug}
            allProducts={products}
            onBack={() => navigateTo('shop-all')}
            onSelectProduct={handleSelectProduct}
            onAddToBag={handleAddToBag}
          />
        )}

        {view === 'community' && <CommunityPage onNavigate={navigateTo} />}
      </main>

      {/* Dark Footer */}
      <Footer onNavigate={navigateTo} onOpenAccount={openAccount} />

      {/* Slide-In Drawers */}
      <NavDrawer
        isOpen={isNavOpen}
        productCount={products.length}
        onClose={() => setIsNavOpen(false)}
        onNavigate={navigateTo}
        onOpenAccount={openAccount}
      />

      <CartDrawer
        whatsappNumber={whatsappNumber}
        isOpen={isCartOpen}
        items={cart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onContinueShopping={() => navigateTo('shop-all')}
      />

      <AccountDrawer
        whatsappNumber={whatsappNumber}
        isOpen={isAccountOpen}
        initialSection={accountSection}
        onClose={() => setIsAccountOpen(false)}
      />
    </div>
  );
}
