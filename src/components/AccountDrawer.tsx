import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AccountSection, ClientRecord } from '../types';

interface AccountDrawerProps {
  client: ClientRecord | null;
  isOpen: boolean;
  initialSection: AccountSection;
  onClose: () => void;
}

export function AccountDrawer({
  client,
  isOpen,
  initialSection,
  onClose,
}: AccountDrawerProps) {
  const [activeTab, setActiveTab] = useState<AccountSection>(initialSection);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialSection);
    }
  }, [isOpen, initialSection]);

  if (!isOpen) return null;

  const cleanWhatsapp = client?.whatsapp
    ? client.whatsapp.replace(/[^\d+]/g, '')
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Account and support"
    >
      <div
        className="fixed inset-0 bg-black/45"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-[420px] h-full bg-[#FFFFFF] border-l border-[#D9D9D9] flex flex-col">
        <div className="h-14 px-5 border-b border-[#D9D9D9] flex items-center justify-between shrink-0">
          <h2 className="text-[13px] font-medium uppercase tracking-[0.12em] text-[#111111]">
            ACCOUNT &amp; SUPPORT
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account panel"
            className="w-10 h-10 -mr-2 flex items-center justify-center text-[#111111] hover:opacity-65 cursor-pointer"
          >
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        {/* Section Tabs */}
        <div className="px-5 py-3 border-b border-[#D9D9D9] flex items-center gap-4 overflow-x-auto shrink-0">
          {(
            [
              ['orders', 'ORDERS'],
              ['track', 'TRACK'],
              ['returns', 'RETURNS'],
              ['contact', 'CONTACT'],
            ] as Array<[AccountSection, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`text-[12px] uppercase tracking-[0.1em] pb-1 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === id
                  ? 'text-[#111111] font-medium border-b border-[#111111]'
                  : 'text-[#6B6B6B] hover:text-[#111111]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6">
          {(activeTab === 'orders' || activeTab === 'members') && (
            <div className="space-y-6">
              <div>
                <h3 className="text-[20px] font-medium uppercase text-[#111111] mb-2">
                  AMERI MEMBERS &amp; ORDERS
                </h3>
                <p className="text-[14px] leading-relaxed text-[#6B6B6B]">
                  Order receipts and dispatch updates are sent directly to the email address provided at checkout.
                </p>
              </div>
              <div className="border border-[#D9D9D9] p-4 space-y-2">
                <p className="text-[12px] uppercase tracking-[0.1em] text-[#6B6B6B]">
                  DISPATCH STANDARD
                </p>
                <p className="text-[14px] text-[#111111]">
                  All orders ship in 1–3 business days with tracked courier delivery.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'track' && (
            <div className="space-y-4">
              <h3 className="text-[20px] font-medium uppercase text-[#111111]">
                TRACK AN ORDER
              </h3>
              <p className="text-[14px] leading-relaxed text-[#6B6B6B]">
                Once your order dispatches (1–3 business days), a tracking link is sent to your checkout email. For live updates, contact our studio team with your order reference.
              </p>
              <a
                href="mailto:support@ameri.com?subject=Order%20Status%20Inquiry"
                className="inline-flex items-center justify-center w-full h-11 bg-[#111111] text-[#FFFFFF] text-[13px] font-medium uppercase tracking-[0.1em] hover:bg-[#2A2A2A]"
              >
                EMAIL SUPPORT
              </a>
            </div>
          )}

          {activeTab === 'returns' && (
            <div className="space-y-4">
              <h3 className="text-[20px] font-medium uppercase text-[#111111]">
                RETURNS &amp; EXCHANGES
              </h3>
              <p className="text-[14px] leading-relaxed text-[#6B6B6B]">
                Unworn garments with original tags and packaging may be returned or exchanged within 14 days of delivery.
              </p>
              <p className="text-[14px] leading-relaxed text-[#6B6B6B]">
                Email{' '}
                <a href="mailto:support@ameri.com" className="text-[#111111] underline">
                  support@ameri.com
                </a>{' '}
                with your order reference to request a return label.
              </p>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="space-y-4">
              <h3 className="text-[20px] font-medium uppercase text-[#111111]">
                CONTACT STUDIO
              </h3>
              <p className="text-[14px] leading-relaxed text-[#6B6B6B]">
                Client support operates Monday to Friday, 9:00–18:00 GMT.
              </p>
              <div className="border-t border-[#D9D9D9] pt-4 space-y-3 text-[14px]">
                <p className="text-[#111111]">
                  Email:{' '}
                  <a href="mailto:support@ameri.com" className="underline">
                    support@ameri.com
                  </a>
                </p>
                {cleanWhatsapp && (
                  <p className="text-[#111111]">
                    WhatsApp:{' '}
                    <a
                      href={`https://wa.me/${cleanWhatsapp.replace(/^\+/, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
                    >
                      {client?.whatsapp}
                    </a>
                  </p>
                )}
                <p className="text-[#6B6B6B]">Dispatch window: 1–3 business days</p>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
