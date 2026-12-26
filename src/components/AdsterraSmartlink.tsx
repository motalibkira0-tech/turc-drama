type Props = { className?: string };

const SMARTLINK_URL = "https://asiafilm.org/4/c081ba972ea755c81674e83c5d54af71";

export function AdsterraSmartlink({ className = "" }: Props) {
  return (
    <section className={`container-shell pb-8 ${className}`} aria-label="رابط إعلاني">
      <div className="mx-auto max-w-5xl rounded-xl border border-white/10 bg-white/[0.02] p-4 text-center">
        <p className="mb-3 text-xs text-zinc-500">رابط إعلاني</p>
        <a
          href={SMARTLINK_URL}
          target="_blank"
          rel="sponsored nofollow noopener noreferrer"
          className="inline-flex items-center justify-center rounded-lg border border-brand-gold/30 bg-brand-gold/10 px-5 py-3 text-sm font-bold text-brand-gold transition hover:bg-brand-gold/20"
        >
          اكتشف المزيد
        </a>
      </div>
    </section>
  );
}
