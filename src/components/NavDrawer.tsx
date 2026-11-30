import { X } from 'lucide-react';
import { AccountSection, AppView } from '../types';

interface NavDrawerProps {
  isOpen: boolean;
  productCount: number;
  onClose: () => void;
  onNavigate: (view: AppView) => void;
  onOpenAccount: (section: AccountSection) => void;
}

export function NavDrawer({
  isOpen,
  productCount,
  onClose,
  onNavigate,
  onOpenAccount,
}: NavDrawerProps) {
  if (!isOpen) return null;

  const go = (view: AppView) => {
    onNavigate(view);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-start"
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
    >
      <div
        className="fixed inset-0 bg-black/45"
        onClick={onClose}
        aria-hidden="true"
      />

      <nav className="relative z-10 w-full max-w-[360px] h-full bg-[#FFFFFF] border-r border-[#D9D9D9] flex flex-col justify-between">
        <div>
          <div className="h-14 px-5 border-b border-[#D9D9D9] flex items-center justify-between">
            <span className="text-[13px] font-medium uppercase tracking-[0.14em] text-[#111111]">
              MENU
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="w-10 h-10 -mr-2 flex items-center justify-center text-[#111111] hover:opacity-65 cursor-pointer"
            >
              <X size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          <ul className="divide-y divide-[#D9D9D9] px-5">
            <li>
              <button
                type="button"
                onClick={() => go('home')}
                className="w-full py-5 text-left text-[26px] font-normal uppercase tracking-[-0.02em] text-[#111111] hover:opacity-60 transition-opacity cursor-pointer"
              >
                HOME
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => go('shop-all')}
                className="w-full py-5 text-left flex items-baseline justify-between text-[26px] font-normal uppercase tracking-[-0.02em] text-[#111111] hover:opacity-60 transition-opacity cursor-pointer"
              >
                <span>SHOP ALL</span>
                {productCount > 0 && (
                  <span className="text-[13px] tracking-[0.1em] text-[#6B6B6B] tabular-nums">
                    {productCount}
                  </span>
                )}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => go('community')}
                className="w-full py-5 text-left text-[26px] font-normal uppercase tracking-[-0.02em] text-[#111111] hover:opacity-60 transition-opacity cursor-pointer"
              >
                THE COMMUNITY
              </button>
            </li>
          </ul>

          <div className="px-5 pt-6 space-y-3">
            <p className="text-[12px] uppercase tracking-[0.12em] text-[#6B6B6B]">
              CLIENT SERVICES
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAccount('orders');
              }}
              className="block text-[14px] text-[#111111] hover:underline underline-offset-4 cursor-pointer"
            >
              Orders &amp; account
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAccount('track');
              }}
              className="block text-[14px] text-[#111111] hover:underline underline-offset-4 cursor-pointer"
            >
              Track an order
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAccount('contact');
              }}
              className="block text-[14px] text-[#111111] hover:underline underline-offset-4 cursor-pointer"
            >
              Contact support
            </button>
          </div>
        </div>

        <div className="p-5 border-t border-[#D9D9D9] text-[12px] uppercase tracking-[0.1em] text-[#6B6B6B]">
          support@ameri.com · KEEP GOING.
        </div>
      </nav>
    </div>
  );
}
