import { Star } from "lucide-react";

export function RatingBadge({ value, count }: { value?: number | null; count?: number | null }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-xl border border-brand-gold/20 bg-brand-gold/10 px-3 py-2">
      <Star className="h-5 w-5 fill-brand-gold text-brand-gold" />
      <div>
        <div className="font-extrabold text-brand-gold leading-none">{(value ?? 0).toFixed(1)} / 10</div>
        {typeof count === "number" && <div className="text-[11px] text-zinc-400 mt-0.5">{count.toLocaleString("ar-EG")} صوت</div>}
      </div>
    </div>
  );
}
