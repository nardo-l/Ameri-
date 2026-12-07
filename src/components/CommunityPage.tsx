import { COMMUNITY_BANNER_IMAGE, HERO_POSTER_IMAGE } from '../data/catalog';
import { AppView } from '../types';

interface CommunityPageProps {
  onNavigate: (view: AppView) => void;
}

const COMMUNITY_DISPATCHES = [
  {
    number: '01',
    city: 'LONDON — EAST',
    title: 'CONCRETE & LOOPBACK',
    body: 'Shot on 35mm outside our Bethnal Green studio space. Collection 04 uniforms tested through late-autumn concrete and rain.',
  },
  {
    number: '02',
    city: 'TOKYO — SHIBUYA',
    title: 'UTILITY IN MOTION',
    body: 'Architects, sound engineers, and ceramicists wearing our 520gsm boxy fleece and ripstop utility trousers through daily studio practice.',
  },
  {
    number: '03',
    city: 'NEW YORK — LOWER EAST',
    title: 'KEEP GOING.',
    body: 'An ongoing archive of independent builders who value permanence over seasonal noise. Zero logos. Heavyweight form.',
  },
];

export function CommunityPage({ onNavigate }: CommunityPageProps) {
  return (
    <div>
      {/* Editorial Hero Banner */}
      <section className="relative w-full aspect-[8/5] md:aspect-[21/9] bg-[#111111] overflow-hidden mb-[64px]">
        <img
          src={COMMUNITY_BANNER_IMAGE}
          alt="AMERI community members standing outside gallery"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/45" aria-hidden="true" />
        <div className="relative z-10 h-full max-w-[1440px] mx-auto px-4 md:px-8 flex flex-col items-start justify-center text-left">
          <p className="text-[12px] uppercase tracking-[0.16em] text-white/85 mb-3 pl-4 md:pl-0">
            AMERI JOURNAL &amp; STOCKISTS
          </p>
          <h1 className="text-[48px] sm:text-[60px] md:text-[72px] font-medium leading-[0.94] tracking-[-0.03em] uppercase text-white pl-4 md:pl-0">
            THE COMMUNITY
          </h1>
        </div>
      </section>

      {/* Editorial Dispatches */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8 py-14 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10 pb-14 border-b border-[#D9D9D9]">
          {COMMUNITY_DISPATCHES.map((item) => (
            <article key={item.number} className="border-t border-[#111111] pt-5">
              <div className="flex items-center justify-between text-[12px] uppercase tracking-[0.1em] text-[#6B6B6B] mb-3">
                <span>{item.number}</span>
                <span>{item.city}</span>
              </div>
              <h2 className="text-[22px] font-medium uppercase tracking-[-0.01em] text-[#111111] mb-3">
                {item.title}
              </h2>
              <p className="text-[15px] leading-relaxed text-[#6B6B6B]">
                {item.body}
              </p>
            </article>
          ))}
        </div>

        {/* Lookbook Feature + CTA */}
        <div className="pt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 aspect-[16/9] bg-[#F4F4F4] overflow-hidden">
            <img
              src={HERO_POSTER_IMAGE}
              alt="AMERI Collection 04 brutalist lookbook"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-5">
            <p className="text-[12px] uppercase tracking-[0.12em] text-[#6B6B6B] mb-3">
              SELECT RETAILERS &amp; STUDIO
            </p>
            <h2 className="text-[36px] md:text-[44px] font-normal leading-[0.96] tracking-[-0.02em] uppercase text-[#111111] mb-4">
              BUILT TO OUTLAST THE DROP CYCLE
            </h2>
            <p className="text-[15px] leading-relaxed text-[#6B6B6B] mb-7">
              Available online and at select architectural concept stores in London, Tokyo, Seoul, and New York. Every piece ships within 1–3 business days.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('shop-all')}
              className="px-8 py-4 bg-[#111111] text-[#FFFFFF] text-[13px] font-medium uppercase tracking-[0.12em] hover:bg-[#2A2A2A] transition-colors cursor-pointer"
            >
              SHOP COLLECTION 04
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
