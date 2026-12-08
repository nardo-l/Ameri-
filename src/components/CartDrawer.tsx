import { Minus, Plus, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { buildWhatsAppOrderUrl, submitOrder } from '../lib/storeApi';
import { CartItem } from '../types';

interface CartDrawerProps {
  whatsappNumber: string;
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  onContinueShopping: () => void;
}

export function CartDrawer({
  whatsappNumber,
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onContinueShopping,
}: CartDrawerProps) {
  const [checkoutStep, setCheckoutStep] = useState<'bag' | 'form' | 'confirmed'>('bag');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrderRef, setConfirmedOrderRef] = useState('');

  if (!isOpen) return null;

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  const whatsappOrderUrl = buildWhatsAppOrderUrl(whatsappNumber, items, {
    customerName,
    address: shippingAddress,
  });

  const handleCheckoutSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (
      !customerName.trim() ||
      !customerEmail.includes('@') ||
      !customerPhone.trim() ||
      !shippingAddress.trim()
    ) {
      setFormError('Please complete your name, email, phone number, and shipping address.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);

    try {
      const { orderId } = await submitOrder(
        {
          customerName,
          email: customerEmail,
          phone: customerPhone,
          address: shippingAddress,
        },
        items
      );
      setConfirmedOrderRef(orderId.slice(0, 8).toUpperCase());
      onClearCart();
      setCheckoutStep('confirmed');
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your order right now. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (checkoutStep === 'confirmed') {
      setCheckoutStep('bag');
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/45"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Sharp-Edged Drawer */}
      <aside className="relative z-10 w-full max-w-[420px] h-full bg-[#FFFFFF] border-l border-[#D9D9D9] flex flex-col">
        {/* Header */}
        <div className="h-14 px-5 border-b border-[#D9D9D9] flex items-center justify-between shrink-0">
          <h2 className="text-[13px] font-medium uppercase tracking-[0.12em] text-[#111111] tabular-nums">
            {checkoutStep === 'confirmed'
              ? 'ORDER CONFIRMED'
              : checkoutStep === 'form'
              ? 'CHECKOUT'
              : `BAG (${totalCount})`}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bag"
            className="w-10 h-10 -mr-2 flex items-center justify-center text-[#111111] hover:opacity-65 cursor-pointer"
          >
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-6">
          {checkoutStep === 'confirmed' ? (
            <div className="py-8">
              <p className="text-[12px] uppercase tracking-[0.12em] text-[#6B6B6B] mb-2">
                DISPATCHING IN 1–3 BUSINESS DAYS
              </p>
              <h3 className="text-[28px] font-medium leading-[1.05] uppercase text-[#111111] mb-4">
                ORDER #{confirmedOrderRef} CONFIRMED
              </h3>
              <p className="text-[14px] leading-relaxed text-[#6B6B6B] mb-8">
                Thank you, {customerName}. Your order has been received and a confirmation will be sent to {customerEmail}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCheckoutStep('bag');
                  handleClose();
                  onContinueShopping();
                }}
                className="w-full h-12 bg-[#111111] text-[#FFFFFF] text-[13px] font-medium uppercase tracking-[0.12em] hover:bg-[#2A2A2A] transition-colors cursor-pointer"
              >
                CONTINUE SHOPPING
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <p className="text-[14px] uppercase tracking-[0.1em] text-[#6B6B6B] mb-6">
                YOUR BAG IS EMPTY
              </p>
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onContinueShopping();
                }}
                className="px-7 py-3.5 bg-[#111111] text-[#FFFFFF] text-[13px] font-medium uppercase tracking-[0.12em] hover:bg-[#2A2A2A] transition-colors cursor-pointer"
              >
                SHOP ALL
              </button>
            </div>
          ) : checkoutStep === 'form' ? (
            <form id="ameri-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-[12px] uppercase tracking-[0.1em] text-[#111111] mb-1.5"
                >
                  FULL NAME
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full h-11 px-3 border border-[#D9D9D9] text-[14px] text-[#111111] bg-[#FFFFFF]"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-email"
                  className="block text-[12px] uppercase tracking-[0.1em] text-[#111111] mb-1.5"
                >
                  EMAIL ADDRESS
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-11 px-3 border border-[#D9D9D9] text-[14px] text-[#111111] bg-[#FFFFFF]"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-[12px] uppercase tracking-[0.1em] text-[#111111] mb-1.5"
                >
                  PHONE NUMBER
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+44 7700 900077"
                  className="w-full h-11 px-3 border border-[#D9D9D9] text-[14px] text-[#111111] bg-[#FFFFFF]"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-[12px] uppercase tracking-[0.1em] text-[#111111] mb-1.5"
                >
                  SHIPPING ADDRESS
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="42 Redchurch Street, London E2 7DP"
                  className="w-full h-11 px-3 border border-[#D9D9D9] text-[14px] text-[#111111] bg-[#FFFFFF]"
                />
              </div>

              {formError && (
                <p
                  role="alert"
                  className="text-[12px] text-[#111111] bg-[#F4F4F4] border border-[#111111] p-3"
                >
                  {formError}
                </p>
              )}

              <button
                type="button"
                onClick={() => setCheckoutStep('bag')}
                className="text-[12px] uppercase tracking-[0.1em] text-[#6B6B6B] underline underline-offset-4 hover:text-[#111111] cursor-pointer"
              >
                ← BACK TO BAG
              </button>
            </form>
          ) : (
            <ul className="divide-y divide-[#D9D9D9]">
              {items.map((item) => (
                <li key={item.key} className="py-5 first:pt-0 flex gap-4">
                  <div className="w-20 h-20 bg-[#F4F4F4] p-2 shrink-0 flex items-center justify-center">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.productName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span className="text-[10px] uppercase tracking-[0.1em] text-[#6B6B6B]">
                        AMERI
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[14px] font-medium text-[#111111] leading-snug">
                          {item.productName}
                        </p>
                        <p className="mt-0.5 text-[12px] uppercase tracking-[0.06em] text-[#6B6B6B]">
                          {[item.color, item.size].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                      <span className="text-[14px] text-[#111111] tabular-nums shrink-0">
                        ${item.unitPrice * item.quantity}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#D9D9D9] h-8">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, -1)}
                          aria-label={`Decrease quantity of ${item.productName}`}
                          className="w-8 h-full flex items-center justify-center text-[#111111] hover:bg-[#F4F4F4] cursor-pointer"
                        >
                          <Minus size={12} strokeWidth={1.5} aria-hidden="true" />
                        </button>
                        <span className="w-8 text-center text-[12px] tabular-nums text-[#111111]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantity >= item.maxStock}
                          onClick={() => onUpdateQuantity(item.key, 1)}
                          aria-label={`Increase quantity of ${item.productName}`}
                          className="w-8 h-full flex items-center justify-center text-[#111111] hover:bg-[#F4F4F4] disabled:opacity-40 cursor-pointer"
                        >
                          <Plus size={12} strokeWidth={1.5} aria-hidden="true" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        className="text-[11px] uppercase tracking-[0.08em] text-[#6B6B6B] underline underline-offset-4 hover:text-[#111111] cursor-pointer"
                      >
                        REMOVE
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && checkoutStep !== 'confirmed' && (
          <div className="p-5 border-t border-[#D9D9D9] bg-[#FFFFFF] shrink-0 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] uppercase tracking-[0.1em] text-[#6B6B6B]">
                SUBTOTAL
              </span>
              <span className="text-[18px] font-medium tabular-nums text-[#111111]">
                ${subtotal}
              </span>
            </div>
            <p className="text-[12px] text-[#6B6B6B] pb-1">
              Ships in 1–3 business days. Taxes calculated at checkout.
            </p>

            {checkoutStep === 'bag' ? (
              <>
                <button
                  type="button"
                  onClick={() => setCheckoutStep('form')}
                  className="w-full h-12 bg-[#111111] text-[#FFFFFF] text-[13px] font-medium uppercase tracking-[0.12em] hover:bg-[#2A2A2A] transition-colors cursor-pointer"
                >
                  CHECKOUT — ${subtotal}
                </button>
                <a
                  href={whatsappOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-11 border border-[#111111] bg-[#FFFFFF] text-[#111111] text-[12px] font-medium uppercase tracking-[0.12em] hover:bg-[#F4F4F4] transition-colors flex items-center justify-center"
                >
                  ORDER VIA WHATSAPP
                </a>
              </>
            ) : (
              <>
                <button
                  type="submit"
                  form="ameri-checkout-form"
                  disabled={isSubmitting}
                  className="w-full h-12 bg-[#111111] text-[#FFFFFF] text-[13px] font-medium uppercase tracking-[0.12em] hover:bg-[#2A2A2A] disabled:bg-[#6B6B6B] transition-colors cursor-pointer"
                >
                  {isSubmitting ? 'PLACING ORDER...' : `PLACE ORDER — $${subtotal}`}
                </button>
                <a
                  href={whatsappOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-11 border border-[#111111] bg-[#FFFFFF] text-[#111111] text-[12px] font-medium uppercase tracking-[0.12em] hover:bg-[#F4F4F4] transition-colors flex items-center justify-center"
                >
                  ORDER VIA WHATSAPP
                </a>
              </>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
