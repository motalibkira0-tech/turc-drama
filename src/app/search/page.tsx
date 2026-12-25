import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchClient } from "@/components/SearchClient";
import { getDistinctGenres, getDistinctYears } from "@/lib/data";

export const metadata: Metadata = {
  title: "بحث المسلسلات التركية",
  description: "ابحث عن المسلسلات التركية بالاسم العربي أو التركي أو اسم الممثل مع فلاتر متقدمة.",
  alternates: { canonical: "/search" },
};

export const revalidate = 3600;

export default async function SearchPage() {
  const [genres, years] = await Promise.all([getDistinctGenres(), getDistinctYears()]);
  return (
    <Suspense fallback={<div className="container-shell py-16 text-zinc-400">جارٍ التحميل...</div>}>
      <SearchClient initialMeta={{ genres, years }} />
    </Suspense>
  );
}
