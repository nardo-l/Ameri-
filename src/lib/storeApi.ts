import { CLIENT_SLUG } from '../data/catalog';
import { CartItem, ClientRecord, StoreProduct, StoreVariant } from '../types';
import { isSupabaseConfigured, supabase } from './supabase';

/**
 * Validates image URLs from database records so only safe HTTP(S) or root-relative paths render.
 */
export function sanitizeImageUrl(url: unknown): string | null {
  if (typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return null;
  }
  return null;
}

function normalizeProduct(raw: Record<string, unknown>, clientId: string): StoreProduct {
  const rawImages = Array.isArray(raw.images) ? raw.images : [];
  const images = rawImages
    .map((img) => sanitizeImageUrl(img))
    .filter((img): img is string => img !== null);

  const rawVariants = Array.isArray(raw.store_variants)
    ? (raw.store_variants as Record<string, unknown>[])
    : [];

  const variants: StoreVariant[] = rawVariants
    .filter((v) => !v.client_id || v.client_id === clientId)
    .map((v) => ({
      id: String(v.id ?? ''),
      client_id: String(v.client_id ?? clientId),
      product_id: String(v.product_id ?? raw.id ?? ''),
      size: typeof v.size === 'string' ? v.size.trim() : '',
      color: typeof v.color === 'string' ? v.color.trim() : '',
      sku: typeof v.sku === 'string' ? v.sku : '',
      stock: typeof v.stock === 'number' ? v.stock : Number(v.stock ?? 0),
    }));

  return {
    id: String(raw.id ?? ''),
    client_id: String(raw.client_id ?? clientId),
    name: String(raw.name ?? ''),
    slug: String(raw.slug ?? ''),
    description: typeof raw.description === 'string' ? raw.description : '',
    category: typeof raw.category === 'string' ? raw.category : 'Essentials',
    price: typeof raw.price === 'number' ? raw.price : Number(raw.price ?? 0),
    images,
    featured: Boolean(raw.featured),
    active: Boolean(raw.active),
    created_at: String(raw.created_at ?? ''),
    store_variants: variants,
  };
}

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Storefront connection is not configured. Please add SUPABASE_URL and SUPABASE_ANON_KEY to your environment.'
    );
  }
  return supabase;
}

/**
 * Fetches the AMERI client row (multi-tenant anchor).
 */
export async function fetchClientRecord(): Promise<ClientRecord> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('clients')
    .select('id, slug, name, whatsapp')
    .eq('slug', CLIENT_SLUG)
    .single();

  if (error || !data) {
    console.error('Supabase clients query failed:', error ?? 'No matching client row');
    throw new Error("Couldn't load the store. Please try again.");
  }

  return {
    id: String(data.id),
    slug: String(data.slug),
    name: String(data.name ?? 'AMERI'),
    whatsapp: typeof data.whatsapp === 'string' ? data.whatsapp : null,
  };
}

/**
 * Fetches all active products and their variants for this client_id, ordered newest first.
 */
export async function fetchActiveProducts(clientId: string): Promise<StoreProduct[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('store_products')
    .select(
      'id, client_id, name, slug, description, category, price, images, featured, active, created_at, store_variants(id, client_id, product_id, size, color, sku, stock)'
    )
    .eq('client_id', clientId)
    .eq('active', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Supabase store_products query failed:', error);
    throw new Error("Couldn't load the store. Please try again.");
  }

  return (data ?? []).map((row) =>
    normalizeProduct(row as Record<string, unknown>, clientId)
  );
}

/**
 * Fetches a single active product by slug for this client_id.
 */
export async function fetchProductBySlug(
  clientId: string,
  slug: string
): Promise<StoreProduct | null> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('store_products')
    .select(
      'id, client_id, name, slug, description, category, price, images, featured, active, created_at, store_variants(id, client_id, product_id, size, color, sku, stock)'
    )
    .eq('client_id', clientId)
    .eq('slug', slug)
    .eq('active', true)
    .maybeSingle();

  if (error) {
    console.error('Supabase product slug query failed:', error);
    throw new Error("Couldn't load the store. Please try again.");
  }

  if (!data) {
    return null;
  }

  return normalizeProduct(data as Record<string, unknown>, clientId);
}

export interface CheckoutCustomerInput {
  customerName: string;
  email: string;
  phone: string;
  address: string;
}

/**
 * Inserts one order into store_orders and line items into store_order_items.
 * Generates the order UUID client-side so we never perform a SELECT/read-back
 * on insert-only RLS tables.
 */
export async function submitOrder(
  clientId: string,
  customer: CheckoutCustomerInput,
  items: CartItem[]
): Promise<{ orderId: string }> {
  const client = requireSupabase();

  if (items.length === 0) {
    throw new Error('Your bag is empty.');
  }

  const orderId = crypto.randomUUID();
  const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const { error: orderError } = await client.from('store_orders').insert({
    id: orderId,
    client_id: clientId,
    customer_name: customer.customerName.trim(),
    email: customer.email.trim(),
    phone: customer.phone.trim(),
    address: customer.address.trim(),
    status: 'pending',
    total,
  });

  if (orderError) {
    throw new Error('Could not place your order. Please verify your details and try again.');
  }

  const orderItemsPayload = items.map((item) => ({
    client_id: clientId,
    order_id: orderId,
    variant_id: item.variantId,
    product_name: item.productName,
    size: item.size || 'ONE SIZE',
    qty: item.quantity,
    unit_price: item.unitPrice,
  }));

  const { error: itemsError } = await client
    .from('store_order_items')
    .insert(orderItemsPayload);

  if (itemsError) {
    throw new Error('Could not save order items. Please try again or contact support.');
  }

  return { orderId };
}

/**
 * Inserts a newsletter subscription for this client_id.
 * Handles Postgres duplicate key error (23505) gracefully.
 */
export async function subscribeNewsletter(
  clientId: string,
  email: string
): Promise<'subscribed' | 'duplicate'> {
  const client = requireSupabase();
  const normalized = email.trim().toLowerCase();

  const { error } = await client.from('store_newsletter').insert({
    client_id: clientId,
    email: normalized,
  });

  if (error) {
    if (error.code === '23505') {
      return 'duplicate';
    }
    throw new Error('Unable to join updates right now. Please try again.');
  }

  return 'subscribed';
}
