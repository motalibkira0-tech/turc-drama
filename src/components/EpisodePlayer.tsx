"use client";

import { useEffect, useRef, useState } from "react";
import type Hls from "hls.js";
import { extractYouTubeVideoId, youtubeEmbedUrl } from "@/lib/youtube";

type Props = {
  src: string;
  format?: string | null;
  poster?: string;
  title: string;
};

function isHlsSource(src: string, format?: string | null) {
  if (format === "hls") return true;
  if (format === "mp4" || format === "youtube") return false;
  return /\\.m3u8(\\?|#|$)/i.test(src);
}

function isUqloadEmbed(src: string) {
  try {
    const url = new URL(src);
    const isUqloadHost = /(^|\\.)uqload\\.(vc|com|to|net)$/i.test(url.hostname);
    return url.protocol === "https:" && isUqloadHost && /^\\/embed-[^/]+\\.html$/i.test(url.pathname);
  } catch {
    return false;
  }
}

export function EpisodePlayer({ src, format, poster, title }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);

  const isYouTube = format === "youtube" || /(?:youtube\\.com|youtu\\.be)/i.test(src);
  const youtubeId = isYouTube ? extractYouTubeVideoId(src) : null;
  const isUqload = isUqloadEmbed(src);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src || isYouTube || isUqload) return;

    let cancelled = false;
    let hlsInstance: Hls | null = null;
    setError(null);

    const cleanup = () => {
      cancelled = true;
      if (hlsInstance) {
        hlsInstance.destroy();
        hlsInstance = null;
      }
      video.removeAttribute("src");
      video.load();
    };

    if (isHlsSource(src, format)) {
      // Safari / iOS can play HLS natively; other browsers use hls.js.
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = src;
      } else {
        import("hls.js")
          .then(({ default: HlsClass }) => {
            if (cancelled) return;
            if (!HlsClass.isSupported()) {
              setError("متصفحك لا يدعم تشغيل الفيديو بصيغة HLS.");
              return;
            }
            const hls = new HlsClass({ enableWorker: true });
            hlsInstance = hls;
            hls.loadSource(src);
            hls.attachMedia(video);
            hls.on(HlsClass.Events.ERROR, (_event, data) => {
              if (!data.fatal) return;
              if (data.type === HlsClass.ErrorTypes.NETWORK_ERROR) {
                hls.startLoad();
              } else if (data.type === HlsClass.ErrorTypes.MEDIA_ERROR) {
                hls.recoverMediaError();
              } else {
                setError("تعذر تشغيل الفيديو. قد يكون الرابط منتهيًا أو غير متاح حاليًا.");
                hls.destroy();
              }
            });
          })
          .catch(() => {
            if (!cancelled) setError("تعذر تحميل مشغل الفيديو.");
          });
      }
    } else {
      video.src = src;
    }

    return cleanup;
  }, [src, format, isYouTube, isUqload]);

  if (isYouTube) {
    if (!youtubeId) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-black px-4 text-center text-xs font-semibold text-red-200">
          رابط يوتيوب غير صالح.
        </div>
      );
    }
    return (
      <div className="h-full w-full bg-black">
        <iframe
          src={youtubeEmbedUrl(youtubeId)}
          title={title}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    );
  }

  if (isUqload) {
    return (
      <div className="h-full w-full bg-black">
        <iframe
          src={src}
          title={title}
          className="h-full w-full"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    );
  }

  return (
    <div className="relative h-full w-full bg-black">
      <video
        ref={videoRef}
        controls
        playsInline
        preload="metadata"
        poster={poster}
        title={title}
        className="h-full w-full"
        onError={() => {
          const v = videoRef.current;
          if (v?.error) {
            setError("تعذر تشغيل الفيديو. تأكد من صحة الرابط وأن المصدر يسمح بالتشغيل من مواقع أخرى (CORS).");
          }
        }}
      />
      {error ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-black/85 px-4 py-3 text-center text-xs font-semibold text-red-200">
          {error}
        </div>
      ) : null}
    </div>
  );
}
