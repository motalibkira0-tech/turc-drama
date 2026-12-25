export const SITE_NAME = "دراما تركية";
export const SITE_NAME_EN = "Turc Drama";
export const SITE_TAGLINE = "دليلك الأول للمسلسلات التركية";
export const SITE_DESCRIPTION =
  "موقع دراما تركية | Turc Drama عربي متخصص في المسلسلات التركية: أخبار، مواعيد عرض، حلقات، ممثلون، تقييمات، وتحليلات محدثة تلقائياً.";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const TMDB_BASE_URL = "https://api.themoviedb.org/3";
export const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export const TMDB_IMAGE = {
  poster: `${TMDB_IMAGE_BASE}/w500`,
  posterLarge: `${TMDB_IMAGE_BASE}/w780`,
  backdrop: `${TMDB_IMAGE_BASE}/w1280`,
  backdropOriginal: `${TMDB_IMAGE_BASE}/original`,
  profile: `${TMDB_IMAGE_BASE}/w185`,
  still: `${TMDB_IMAGE_BASE}/w500`,
};

export const PLACEHOLDER_POSTER = "/images/placeholder-poster.svg";
export const PLACEHOLDER_BACKDROP = "/images/placeholder-backdrop.svg";

export function absoluteUrl(path: string) {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
