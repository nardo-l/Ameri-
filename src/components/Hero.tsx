import { useEffect, useRef, useState } from 'react';
import { HERO_COLLECTION_TITLE, HERO_VIDEO_URL } from '../data/catalog';

interface HeroProps {
  onShopNow: () => void;
}

type VideoStatus = 'loading' | 'ready' | 'fallback';

export function Hero({ onShopNow }: HeroProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [status, setStatus] = useState<VideoStatus>(HERO_VIDEO_URL ? 'loading' : 'fallback');

  useEffect(() => {
    if (!HERO_VIDEO_URL) {
      setStatus('fallback');
      return;
    }

    const videoEl = videoRef.current;
    if (videoEl && videoEl.readyState >= 2) {
      setStatus('ready');
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setStatus((current) => (current === 'loading' ? 'fallback' : current));
    }, 10000);

    return () => window.clearTimeout(timeoutId);
  }, []);

  const handleVideoReady = () => {
    setStatus((current) => (current === 'loading' ? 'ready' : current));
    if (videoRef.current) {
      void videoRef.current.play().catch(() => {});
    }
  };

  const handleVideoError = () => {
    setStatus('fallback');
  };

  const isLoading = status === 'loading';
  const isReady = status === 'ready';
  const isFallback = status === 'fallback';

  return (
    <section
      className="relative w-full aspect-[9/7] md:aspect-[16/7] md:max-h-[80vh] bg-[#E5E5E5] overflow-hidden mb-[64px]"
      aria-label="Featured campaign"
    >
      {/* Video Layer (fades in when ready) */}
      {HERO_VIDEO_URL && !isFallback && (
        <video
          ref={videoRef}
          src={HERO_VIDEO_URL}
          autoPlay
          muted
          loop
          playsInline
          onCanPlayThrough={handleVideoReady}
          onLoadedData={handleVideoReady}
          onError={handleVideoError}
          className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 ${
            isReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Flat Dark Scrim Overlay over active video */}
      <div
        className={`absolute inset-0 bg-black/45 transition-opacity duration-500 ${
          isReady ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden="true"
      />

      {/* Solid #E5E5E5 Loading Overlay */}
      <div
        className={`absolute inset-0 z-20 bg-[#E5E5E5] flex flex-col items-center justify-center transition-opacity duration-500 ${
          isLoading ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!isLoading}
      >
        <div
          className="ameri-hero-spinner w-8 h-8 border-2 border-[#111111]/20 border-t-[#111111] mb-4"
          aria-hidden="true"
        />
        <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#111111]">
          LOADING
        </span>
      </div>

      {/* Centered Hero Copy & SHOP NOW CTA */}
      <div
        className={`relative z-10 h-full max-w-[1440px] mx-auto px-4 md:px-8 flex flex-col items-center justify-center text-center transition-opacity duration-500 ${
          isLoading ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
        aria-hidden={isLoading}
      >
        <p
          className={`text-[0.75rem] tracking-[0.18em] uppercase mb-3 ${
            isReady ? 'text-white/90' : 'text-[#4A4A4A]'
          }`}
        >
          {HERO_COLLECTION_TITLE}
        </p>
        <h1
          className={`text-[clamp(2rem,9vw,3rem)] md:text-[88px] font-medium leading-[0.92] tracking-[-0.03em] uppercase mb-7 ${
            isReady ? 'text-white' : 'text-[#111111]'
          }`}
        >
          AMERI
        </h1>
        <button
          type="button"
          onClick={onShopNow}
          tabIndex={isLoading ? -1 : 0}
          style={{ width: '210px', height: '50px' }}
          className={`bg-[#FFFFFF] text-[#111111] text-[13px] font-medium tracking-[0.12em] uppercase hover:bg-[#111111] hover:text-[#FFFFFF] border transition-colors duration-150 flex items-center justify-center shrink-0 cursor-pointer ${
            isReady ? 'border-[#FFFFFF]' : 'border-[#111111]'
          }`}
        >
          SHOP NOW
        </button>
      </div>
    </section>
  );
}
