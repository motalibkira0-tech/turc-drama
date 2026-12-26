export const SITE_NAME = "DramaCom";
export const SITE_NAME_EN = "DramaCom";
export const SITE_TAGLINE = "عالم الدراما بين يديك";
export const SITE_DESCRIPTION =
  "DramaCom منصة عربية لاكتشاف ومتابعة المسلسلات والدراما من مختلف أنحاء العالم، مع معلومات الحلقات والمواسم والممثلين والملخصات وآخر الأخبار.";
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
