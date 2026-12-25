import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "عن الموقع",
  description: "تعرف على موقع دراما تركية | Turc Drama، منصتك العربية لمتابعة المسلسلات التركية.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="container-shell py-10 md:py-14">
      <div className="max-w-3xl mx-auto card-surface p-6 md:p-8">
        <p className="text-brand-gold font-semibold mb-2">من نحن</p>
        <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-6">عن دراما تركية | Turc Drama</h1>
        <div className="space-y-4 text-zinc-300 leading-8">
          <p>
            <strong className="text-white">دراما تركية | Turc Drama</strong> هو موقع عربي متخصص في متابعة المسلسلات التركية، يجمع لك معلومات المسلسلات، مواعيد العرض، تفاصيل الحلقات، التقييمات، وصور الممثلين في مكان واحد بتجربة سهلة وسريعة.
          </p>
          <p>
            نعتمد على واجهة <a href="https://www.themoviedb.org/" className="text-brand-gold hover:underline" target="_blank" rel="noopener noreferrer">TMDB</a> كمصدر لبيانات المسلسلات والصور، مع تحديثات تلقائية دورية، ونضيف محتوى تحريريًا خاصًا مثل الأخبار والتحليلات وملخصات الحلقات.
          </p>
          <p>
            هدفنا تقديم دليل عربي واضح ومنظم لعشاق الدراما التركية، مع احترام حقوق الملكية وعدم استضافة أو بث محتوى محمي بحقوق النشر.
          </p>
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-sm text-zinc-400">
            هذا المنتج يستخدم TMDB API ولكنه غير معتمد أو مُصادق عليه من TMDB.
          </div>
        </div>
      </div>
    </div>
  );
}
