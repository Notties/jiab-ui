/** Shown until every picture is ready, so nothing pops in later. */
export function Loading({ part }: { part?: number }) {
  return (
    <div role="status" className="fixed inset-0 z-30 grid place-content-center justify-items-center gap-4 bg-linear-to-b from-[#93dfe9] via-[#6cc6e4] to-[#58b2dd] text-title font-bold text-[#2d2240]">
      {/* eslint-disable-next-line @next/next/no-img-element -- a small local drawing */}
      <img src="/art/gift.svg" alt="" className="w-24 moving:animate-rattle" />
      Getting the island ready
      {part !== undefined && (
        <span aria-hidden="true" className="block h-4 w-56 overflow-hidden rounded-full bg-white/60">
          <span className="block h-full rounded-full bg-main" style={{ width: `${Math.round(part * 100)}%` }} />
        </span>
      )}
    </div>
  );
}
