import { FormEvent, useState } from 'react';
import { LOGO_URL } from '../data/catalog';
import { subscribeNewsletter } from '../lib/storeApi';
import { AccountSection, AppView } from '../types';

interface FooterProps {
  clientId: string | null;
  onNavigate: (view: AppView) => void;
  onOpenAccount: (section: AccountSection) => void;
}

export function Footer({ clientId, onNavigate, onOpenAccount }: FooterProps) {
  const [email, setEmail] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleJoin = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setIsError(true);
      setStatusMessage('Enter a valid email address.');
      return;
    }

    if (!clientId) {
      setIsError(true);
      setStatusMessage('Newsletter is unavailable right now. Please try again later.');
      return;
    }

    setIsError(false);
    setIsSubmitting(true);
    setStatusMessage('');

    try {
      const result = await subscribeNewsletter(clientId, trimmed);
      if (result === 'duplicate') {
        setStatusMessage("You're already on the list");
      } else {
        setStatusMessage("You're on the list.");
        setEmail('');
      }
    } catch (err) {
      setIsError(true);
      setStatusMessage(
        err instanceof Error ? err.message : 'Unable to subscribe right now.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer className="dark-surface bg-[#111111] text-white border-t border-[#262626]">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-14 md:py-20">
        {/* Top Row: Brand Logo */}
        <div className="mb-12">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home');
            }}
            className="inline-flex items-center justify-center bg-[#111111]"
          >
            <img
              src={LOGO_URL}
              alt="Ameri"
              referrerPolicy="no-referrer"
              className="h-[28px] md:h-[36px] w-auto object-contain block"
            />
          </a>
        </div>

        {/* 3-Column Navigation & Updates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12 pb-14 border-b border-[#2B2B2B]">
          {/* EXPLORE */}
          <div>
            <h2 className="text-[13px] font-medium uppercase tracking-[0.1em] text-white mb-5">
              EXPLORE
            </h2>
            <ul className="space-y-3 text-[14px] text-[#B3B3B3]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shop-all')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Shop all
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Best sellers
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenAccount('members')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Members
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('community')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  About us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('community')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  VIP / Select retailers
                </button>
              </li>
            </ul>
          </div>

          {/* SUPPORT */}
          <div>
            <h2 className="text-[13px] font-medium uppercase tracking-[0.1em] text-white mb-5">
              SUPPORT
            </h2>
            <ul className="space-y-3 text-[14px] text-[#B3B3B3]">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenAccount('orders')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Orders &amp; account
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenAccount('track')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Track an order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenAccount('returns')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Returns
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenAccount('contact')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </li>
              <li>
                <a
                  href="mailto:support@ameri.com"
                  className="hover:text-white transition-colors"
                >
                  support@ameri.com
                </a>
              </li>
            </ul>
          </div>

          {/* UPDATES */}
          <div id="footer-updates">
            <h2 className="text-[13px] font-medium uppercase tracking-[0.1em] text-white mb-5">
              UPDATES
            </h2>
            <p className="text-[14px] text-[#B3B3B3] mb-5 leading-relaxed">
              Early access to Collection 04 drops and studio archive releases.
            </p>
            <form onSubmit={handleJoin} noValidate>
              <div className="flex items-end border-b border-[#666666] focus-within:border-white transition-colors">
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setStatusMessage('');
                    setIsError(false);
                  }}
                  placeholder="EMAIL ADDRESS"
                  className="w-full bg-transparent py-2.5 text-[13px] tracking-[0.06em] text-white placeholder-[#7A7A7A] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="py-2.5 pl-4 text-[13px] font-medium uppercase tracking-[0.1em] text-white hover:text-[#B3B3B3] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isSubmitting ? 'JOINING...' : 'JOIN'}
                </button>
              </div>
              {statusMessage && (
                <p
                  role={isError ? 'alert' : 'status'}
                  className={`mt-2 text-[12px] tracking-[0.04em] ${
                    isError ? 'text-[#E5E5E5]' : 'text-white'
                  }`}
                >
                  {statusMessage}
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Copyright Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12px] tracking-[0.08em] uppercase text-[#8A8A8A]">
          <span>© 2026 AMERI</span>
          <span>SHIP IN 1–3 BUSINESS DAYS</span>
        </div>
      </div>
    </footer>
  );
}
