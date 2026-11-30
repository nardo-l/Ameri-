import { ANNOUNCEMENT_SEGMENTS } from '../data/catalog';

export function AnnouncementBar() {
  const repeatedBlock = (
    <div className="flex items-center shrink-0">
      {ANNOUNCEMENT_SEGMENTS.map((segment, index) => (
        <span key={index} className="inline-flex items-center">
          <span className="px-4 text-[11px] leading-none tracking-[0.12em] uppercase text-white whitespace-nowrap">
            {segment}
          </span>
          <span aria-hidden="true" className="text-[10px] text-white/80 select-none">
            ✦
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      className="ameri-marquee-wrapper dark-surface w-full h-8 bg-[#111111] text-white overflow-hidden flex items-center border-b border-[#262626]"
      role="region"
      aria-label="Store announcements"
    >
      <div className="ameri-marquee-track" aria-live="off">
        {repeatedBlock}
        {repeatedBlock}
        {repeatedBlock}
        {repeatedBlock}
      </div>
    </div>
  );
}
