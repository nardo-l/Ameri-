export function EmptyDropState() {
  const handleJoinClick = () => {
    const target = document.getElementById('footer-updates');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    const emailInput = document.getElementById('footer-newsletter-email') as HTMLInputElement | null;
    if (emailInput) {
      window.setTimeout(() => emailInput.focus(), 350);
    }
  };

  return (
    <div className="border border-[#D9D9D9] bg-[#FFFFFF] px-6 py-12 md:px-10 md:py-16">
      <h3 className="text-[24px] sm:text-[28px] md:text-[32px] font-medium leading-[1.02] tracking-[-0.02em] uppercase text-[#111111]">
        NEW DROP LOADING
      </h3>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[#6B6B6B]">
        Nothing in stock right now. Join the list and you&apos;ll hear first when the next pieces land.
      </p>
      <button
        type="button"
        onClick={handleJoinClick}
        className="mt-6 px-7 py-3.5 bg-[#111111] text-[#FFFFFF] text-[13px] font-medium uppercase tracking-[0.12em] hover:bg-[#2A2A2A] transition-colors whitespace-nowrap cursor-pointer"
      >
        JOIN THE LIST
      </button>
    </div>
  );
}
