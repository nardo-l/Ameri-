export type AppView = 'home' | 'shop-all' | 'product' | 'community';

export interface ClientRecord {
  id: string;
  slug: string;
  name: string;
  whatsapp: string | null;
}

export interface StoreVariant {
  id: string;
  client_id: string;
  product_id: string;
  size: string;
  color: string;
  sku: string;
  stock: number;
}

export interface StoreProduct {
  id: string;
  client_id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  price: number;
  images: string[];
  featured: boolean;
  active: boolean;
  created_at: string;
  store_variants: StoreVariant[];
}

export interface CartItem {
  key: string; // `${productId}__${variantId}`
  productId: string;
  productSlug: string;
  productName: string;
  variantId: string;
  size: string;
  color: string;
  unitPrice: number;
  quantity: number;
  maxStock: number;
  image: string | null;
}

export type SortOption = 'newest' | 'featured' | 'price-asc' | 'price-desc';

export type AccountSection = 'orders' | 'track' | 'returns' | 'contact' | 'members';
