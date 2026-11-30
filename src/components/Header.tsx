import { Menu, ShoppingBag, User } from 'lucide-react';
import { LOGO_URL } from '../data/catalog';
import { AppView } from '../types';

interface HeaderProps {
  bagCount: number;
  onOpenMenu: () => void;
  onOpenCart: () => void;
  onOpenAccount: () => void;
  onNavigate: (view: AppView) => void;
}

export function Header({
  bagCount,
  onOpenMenu,
  onOpenCart,
  onOpenAccount,
  onNavigate,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full h-14 bg-[#FFFFFF] border-b border-[#D9D9D9]">
      <div className="max-w-[1440px] mx-auto h-full px-4 md:px-8 grid grid-cols-3 items-center">
        {/* Left: Hamburger Menu */}
        <div className="flex items-center justify-start">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
            className="w-11 h-11 -ml-2.5 flex items-center justify-center text-[#111111] hover:opacity-65 transition-opacity cursor-pointer"
          >
            <Menu size={20} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        {/* Center: AMERI Logo Image Link */}
        <div className="flex items-center justify-center">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home');
            }}
            className="inline-flex items-center justify-center bg-[#111111] px-3 py-1"
          >
            <img
              src={LOGO_URL}
              alt="Ameri"
              referrerPolicy="no-referrer"
              className="h-[28px] md:h-[36px] w-auto object-contain block"
            />
          </a>
        </div>

        {/* Right: Account & Bag Icons */}
        <div className="flex items-center justify-end gap-1 md:gap-2">
          <button
            type="button"
            onClick={onOpenAccount}
            aria-label="Account and orders"
            className="w-11 h-11 flex items-center justify-center text-[#111111] hover:opacity-65 transition-opacity cursor-pointer"
          >
            <User size={19} strokeWidth={1.5} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Shopping bag, ${bagCount} ${bagCount === 1 ? 'item' : 'items'}`}
            className="relative w-11 h-11 -mr-2 flex items-center justify-center text-[#111111] hover:opacity-65 transition-opacity cursor-pointer"
          >
            <ShoppingBag size={19} strokeWidth={1.5} aria-hidden="true" />
            <span
              className="ml-1 text-[11px] font-medium tabular-nums tracking-[0.04em] text-[#111111]"
              aria-hidden="true"
            >
              {bagCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
