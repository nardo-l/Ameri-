import { SupabaseClient } from '@supabase/supabase-js';
import { FALLBACK_WHATSAPP_NUMBER } from '../data/catalog';
import { CartItem, StoreProduct, StoreVariant } from '../types';
import { isSupabaseConfigured, SITE_ID, supabase } from './supabase';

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

function resolveStorageImageUrl(client: SupabaseClient, rawPath: unknown): string | null {
  if (typeof rawPath !== 'string') return null;
  const trimmed = rawPath.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return sanitizeImageUrl(trimmed);
  }

  const storagePath = trimmed.replace(/^\/+/, '');
  if (!storagePath) return null;

  const { data } = client.storage.from('site-assets').getPublicUrl(storagePath);
  return sanitizeImageUrl(data?.publicUrl);
}

function parseVariants(rawVariants: unknown): StoreVariant[] {
  let list: unknown[] = [];

  if (Array.isArray(rawVariants)) {
    list = rawVariants;
  } else if (typeof rawVariants === 'string' && rawVariants.trim()) {
    try {
      const parsed = JSON.parse(rawVariants);
      if (Array.isArray(parsed)) {
        list = parsed;
      }
    } catch {
      list = [];
    }
  }

  return list
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((v) => ({
      size: typeof v.size === 'string' ? v.size.trim() : '',
      color: typeof v.color === 'string' ? v.color.trim() : '',
      sku: typeof v.sku === 'string' ? v.sku.trim() : '',
      stock: typeof v.stock === 'number' ? v.stock : Number(v.stock ?? 0),
    }));
}

function normalizeProduct(
  client: SupabaseClient,
  raw: Record<string, unknown>
): StoreProduct {
  const rawImages = Array.isArray(raw.images) ? raw.images : [];
  const images = rawImages
    .map((img) => resolveStorageImageUrl(client, img))
    .filter((img): img is string => img !== null);

  const variants = parseVariants(raw.variants);
  const rawStock = typeof raw.stock === 'number' ? raw.stock : Number(raw.stock ?? 0);

  return {
    id: String(raw.id ?? ''),
    name: String(raw.name ?? ''),
    slug: String(raw.slug ?? ''),
    description: typeof raw.description === 'string' ? raw.description : '',
    category: typeof raw.category === 'string' && raw.category.trim() ? raw.category : 'Essentials',
    price: typeof raw.price === 'number' ? raw.price : Number(raw.price ?? 0),
    images,
    variants,
    stock: Number.isFinite(rawStock) ? rawStock : 0,
    created_at: String(raw.created_at ?? ''),
  };
}

function requireSupabase(): SupabaseClient {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Storefront connection is not configured. Please add SUPABASE_URL and SUPABASE_ANON_KEY to your environment.'
    );
  }
  return supabase;
}

/**
 * Fetches all active products for this website_id from the "products" table.
 */
export async function fetchActiveProducts(): Promise<StoreProduct[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('products')
    .select('id,name,slug,description,category,price,images,variants,stock,created_at')
    .eq('website_id', SITE_ID)
    .eq('status', 'active')
    .order('sort_order')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Supabase products query failed:', error);
    throw new Error("Couldn't load the store. Please try again.");
  }

  return (data ?? []).map((row) =>
    normalizeProduct(client, row as Record<string, unknown>)
  );
}

/**
 * Fetches the 3 most recently added active products for the Featured section.
 */
export async function fetchFeaturedProducts(): Promise<StoreProduct[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('products')
    .select('id,name,slug,description,category,price,images,variants,stock,created_at')
    .eq('website_id', SITE_ID)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(3);

  if (error) {
    console.error('Supabase featured products query failed:', error);
    throw new Error("Couldn't load the store. Please try again.");
  }

  return (data ?? []).map((row) =>
    normalizeProduct(client, row as Record<string, unknown>)
  );
}

/**
 * Fetches a single active product by slug for this website_id from the "products" table.
 */
export async function fetchProductBySlug(slug: string): Promise<StoreProduct | null> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('products')
    .select('id,name,slug,description,category,price,images,variants,stock,created_at')
    .eq('website_id', SITE_ID)
    .eq('slug', slug)
    .eq('status', 'active')
    .maybeSingle();

  if (error) {
    console.error('Supabase product slug query failed:', error);
    throw new Error("Couldn't load the store. Please try again.");
  }

  if (!data) {
    return null;
  }

  return normalizeProduct(client, data as Record<string, unknown>);
}

/**
 * Fetches the WhatsApp number from site_content (key "whatsapp") for this website_id,
 * falling back to FALLBACK_WHATSAPP_NUMBER if missing or unavailable.
 */
export async function fetchWhatsappNumber(): Promise<string> {
  if (!isSupabaseConfigured || !supabase) {
    return FALLBACK_WHATSAPP_NUMBER;
  }

  try {
    const { data, error } = await supabase
      .from('site_content')
      .select('*')
      .eq('website_id', SITE_ID)
      .eq('key', 'whatsapp')
      .maybeSingle();

    if (error) {
      console.warn('Unable to load WhatsApp number from site_content, using fallback:', error);
      return FALLBACK_WHATSAPP_NUMBER;
    }

    const row = data as Record<string, unknown> | null;
    const candidate =
      (typeof row?.value === 'string' && row.value) ||
      (typeof row?.content === 'string' && row.content) ||
      (typeof row?.text === 'string' && row.text) ||
      '';

    return candidate.trim() || FALLBACK_WHATSAPP_NUMBER;
  } catch (err) {
    console.warn('Unable to load WhatsApp number from site_content, using fallback:', err);
    return FALLBACK_WHATSAPP_NUMBER;
  }
}

export function buildWhatsAppOrderUrl(
  whatsappNumber: string,
  items: CartItem[],
  customer?: Partial<CheckoutCustomerInput>
): string {
  const digitsOnly = whatsappNumber.replace(/\D/g, '');
  const fallbackDigits = FALLBACK_WHATSAPP_NUMBER.replace(/\D/g, '');
  const targetDigits = digitsOnly || fallbackDigits;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const lines = items.map((item) => {
    const details = [item.color, item.size].filter(Boolean).join(' / ');
    return `- ${item.quantity}x ${item.productName}${details ? ` (${details})` : ''} — $${
      item.unitPrice * item.quantity
    }`;
  });

  const parts = [
    'Hello AMERI, I would like to place an order:',
    '',
    ...lines,
    '',
    `Subtotal: $${subtotal}`,
  ];

  if (customer?.customerName?.trim()) {
    parts.push(`Name: ${customer.customerName.trim()}`);
  }
  if (customer?.address?.trim()) {
    parts.push(`Address: ${customer.address.trim()}`);
  }

  return `https://wa.me/${targetDigits}?text=${encodeURIComponent(parts.join('\n'))}`;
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
    client_id: SITE_ID,
    customer_name: customer.customerName.trim(),
    email: customer.email.trim(),
    phone: customer.phone.trim(),
    address: customer.address.trim(),
    status: 'pending',
    total,
  });

  if (orderError) {
    console.error('Supabase store_orders insert failed:', orderError);
    throw new Error('Could not place your order. Please verify your details and try again.');
  }

  const orderItemsPayload = items.map((item) => ({
    client_id: SITE_ID,
    order_id: orderId,
    variant_id: null,
    product_name: item.productName,
    size: item.size || 'ONE SIZE',
    qty: item.quantity,
    unit_price: item.unitPrice,
  }));

  const { error: itemsError } = await client
    .from('store_order_items')
    .insert(orderItemsPayload);

  if (itemsError) {
    console.error('Supabase store_order_items insert failed:', itemsError);
    throw new Error('Could not save order items. Please try again or contact support.');
  }

  return { orderId };
}

/**
 * Inserts a newsletter subscription for this site.
 * Handles Postgres duplicate key error (23505) gracefully.
 */
export async function subscribeNewsletter(
  email: string
): Promise<'subscribed' | 'duplicate'> {
  const client = requireSupabase();
  const normalized = email.trim().toLowerCase();

  const { error } = await client.from('store_newsletter').insert({
    client_id: SITE_ID,
    email: normalized,
  });

  if (error) {
    if (error.code === '23505') {
      return 'duplicate';
    }
    console.error('Supabase store_newsletter insert failed:', error);
    throw new Error('Unable to join updates right now. Please try again.');
  }

  return 'subscribed';
}
