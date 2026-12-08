export type AppView = 'home' | 'shop-all' | 'product' | 'community';

export interface StoreVariant {
  size: string;
  color: string;
  sku: string;
  stock: number;
}

export interface StoreProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  price: number;
  images: string[];
  featured: boolean;
  variants: StoreVariant[];
  stock: number;
  created_at: string;
}

export interface CartItem {
  key: string; // `${productId}__${color}__${size}`
  productId: string;
  productSlug: string;
  productName: string;
  sku: string;
  size: string;
  color: string;
  unitPrice: number;
  quantity: number;
  maxStock: number;
  image: string | null;
}

export type SortOption = 'newest' | 'featured' | 'price-asc' | 'price-desc';

export type AccountSection = 'orders' | 'track' | 'returns' | 'contact' | 'members';
