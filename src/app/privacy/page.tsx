import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "سياسة الخصوصية",
  description: "سياسة الخصوصية لموقع دراما تركية | Turc Drama.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="container-shell py-10 md:py-14">
      <div className="max-w-3xl mx-auto card-surface p-6 md:p-8">
        <h1 className="text-3xl font-extrabold text-white mb-6">سياسة الخصوصية</h1>
        <div className="space-y-5 text-zinc-300 leading-8">
          <section>
            <h2 className="text-xl font-bold text-white mb-2">البيانات التي نجمعها</h2>
            <p>لا يطلب الموقع إنشاء حساب للزوار. قد نقوم بحفظ تفضيلات بسيطة مثل قائمة المفضلة محليًا على جهازك (Local Storage) لتحسين تجربتك.</p>
          </section>
          <section>
            <h2 className="text-xl font-bold text-white mb-2">ملفات تعريف الارتباط</h2>
            <p>نستخدم ملفات تعريف الارتباط الضرورية فقط لجلسة دخول المدير في لوحة التحكم. قد تستخدم خدمات خارجية (مثل YouTube المضمن) ملفات تعريف ارتباط وفق سياساتها.</p>
          </section>
          <section>
            <h2 className="text-xl font-bold text-white mb-2">مصادر البيانات</h2>
            <p>بيانات المسلسلات والصور تأتي من TMDB API. نحن نعرضها لأغراض معلوماتية ونلتزم بسياسات الاستخدام الخاصة بهم.</p>
          </section>
          <section>
            <h2 className="text-xl font-bold text-white mb-2">حقوق النشر</h2>
            <p>الموقع لا يستضيف ولا يبث حلقات أو مواد فيديو محمية بحقوق النشر. أي مقاطع مضمنة (مثل الإعلانات) تكون من مصادر رسمية متاحة مثل YouTube.</p>
          </section>
          <section>
            <h2 className="text-xl font-bold text-white mb-2">التواصل</h2>
            <p>للاستفسارات المتعلقة بالمحتوى أو الخصوصية، يمكنك التواصل عبر قنوات الموقع الرسمية.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
