"use client";

import { Facebook, Link2, Send } from "lucide-react";
import { useState } from "react";

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-outline !px-3 !py-2 text-sm"
      >
        <Facebook className="h-4 w-4" /> فيسبوك
      </a>
      <a
        href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-outline !px-3 !py-2 text-sm"
      >
        <Send className="h-4 w-4" /> واتساب
      </a>
      <a
        href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-outline !px-3 !py-2 text-sm"
      >
        <Send className="h-4 w-4" /> تيليغرام
      </a>
      <button onClick={copy} className="btn-outline !px-3 !py-2 text-sm" type="button">
        <Link2 className="h-4 w-4" /> {copied ? "تم النسخ" : "نسخ الرابط"}
      </button>
    </div>
  );
}
