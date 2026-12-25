// Shared helpers and official broadcaster YouTube channel registry.

export type OfficialYouTubeChannel = {
  name: string;
  channelId: string;
  uploadsPlaylistId: string;
};

function channel(name: string, channelId: string): OfficialYouTubeChannel {
  // YouTube uploads playlists use "UU" + the channel ID suffix (channel IDs start with "UC").
  return { name, channelId, uploadsPlaylistId: `UU${channelId.slice(2)}` };
}

// Verified official broadcaster channels (main channels + official series channels
// linked from each broadcaster's YouTube "Channels" tab / official website).
// Every channel ID below belongs to the broadcaster or one of its official series.
export const OFFICIAL_YOUTUBE_CHANNELS: OfficialYouTubeChannel[] = [
  // Broadcaster main channels
  channel("Kanal D", "UCFoe1tg8MuHjRzmqXtV816A"),
  channel("Show TV", "UC9JMe_We017gYrRc7kZHgmg"),
  channel("atv", "UCUVZ7T_kwkxDOGFcDlFI-hg"),
  channel("Star TV", "UCsFINj3y7SjBaeUxiSdRjlA"),
  channel("NOW", "UCJe13zu6MyE6Oueac41KAqg"),
  channel("TV8", "UCp4N3g1zcvp8WE2qJ_JKqBg"),
  channel("Kanal 7", "UC0eqqV7viCLfcT39SphmHBQ"),
  channel("Kanal 7 Dizileri", "UCUZ-3tW6yl6uTxgLhuFLgsQ"),
  channel("TRT 1", "UCvFudBDDILdDljN4VIZ4Msw"),

  // Kanal D official series channels
  channel("Uzak Şehir", "UCBmIU28lqzGn_7ehXaJuzhA"),
  channel("Güller ve Günahlar", "UCalPDcmRPlpaaXgNg8csL5w"),
  channel("Eşref Rüya", "UCFQ6ddDglWtXpPK3Qmn3k1w"),
  channel("Daha 17", "UC9qIbva82rrHzSM1kI7Cb6g"),
  channel("Arka Sokaklar", "UCZ16YOjOVQyFtinGdl2-6A"),

  // Show TV official series channels
  channel("Kızılcık Şerbeti", "UCRfLDCtkSwmTdwHrbmC78Xg"),
  channel("Sevdan Bir Ateş", "UCZImCN5KcM17JwnyyoOt74w"),
  channel("Menekşe", "UC1_PenhQr_nukY3ADPeXN4Q"),
  channel("Cevher", "UCJE1vOHJCAcp5NqO3LgsH4w"),

  // atv official series channels
  channel("Altı Üstü İstanbul", "UCpMth28h0W_ycDlZ5KxABDw"),
  channel("Güneşin Doğduğu Yer", "UCIwMJS36WnQUyJnC3slgK-g"),
  channel("Hamal", "UCWTAyCr38jfp1siyrAL16Gg"),
  channel("Adana Ayazı", "UC8Y52-_Q6UKM8jyAFapy9iA"),

  // Star TV official series channels
  channel("Tuzlu Kahve", "UCVrIsj8UiYCHfauVmlI05IA"),
  channel("Başkalarının Hayatı", "UCBPji4yBwHYvOmJYyXMfThQ"),
  channel("Sevdiğim Sensin", "UCX8d_tK-HjGDQkAWUADy9sw"),
  channel("Çirkin", "UC_irRHD_xUVa21y2OvpV-0A"),

  // NOW official series channels
  channel("Sevdam Karadeniz", "UC8yAGBJTY1Tb4SAHOInyjmg"),
  channel("Halef: Köklerin Çağrısı", "UCsVJDy6KueIEQ89-rQ1PF-w"),
  channel("Doktor: Başka Hayatta", "UCIJW2sizQKuIAeBE01eZUMw"),
  channel("Kıskanmak", "UCHhuZq4kIlq8fHmppsZCiOQ"),
  channel("Sakıncalı", "UCu7IZFEp_TU4yV_cmGmA81Q"),
  channel("Kızıl Goncalar", "UCvMf-BavX_3YjG-JPrpPqLw"),
  channel("Gizli Bahçe", "UC4MDoo7EVfZUiyKEGKwO7IA"),
  channel("Aşk Evlilik Boşanma", "UCpV--upTro6feq9m_6HEs0g"),

  // TV8 official series channels
  channel("Sıfırıncı Gün", "UCnI65JJOdzTmqE2z1E_Z-3w"),
  channel("Tuzak", "UC-YW_1ZdI4QrpSzurCH8h6A"),
  channel("Yazgı", "UCH3HcIv94rdihV6QsbEOVKA"),
  channel("Kırmızı Oda", "UCS32Bmm4aPGAYQcXyks3meA"),

  // Kanal 7 official series channels
  channel("Gelin Dizisi", "UC0vRwRiJdcIKoa2bbQZzo2Q"),
  channel("Asiye Dizisi", "UCYk7zeNPIFqabSuAS-g4YZw"),
  channel("Kalbim Sana Emanet", "UCkhcJ6Pzzhxf-UNpGy_RYmw"),
  channel("Zerhun", "UC48t1-hLLpTRkVvbXXNkuCw"),

  // TRT 1 official series channels
  channel("Evlilik Güzeldir", "UCIBdf7Z62h_jYDNptT0DhUQ"),
  channel("Mehmed: Fetihler Sultanı", "UC9KLY6Eftv__Ml3EQVbVasA"),
  channel("Taşacak Bu Deniz", "UCx7gLo8iS4ofgNfBENUxWDA"),
  channel("Gönül Dağı", "UC6zAMy6boneCLJzRKiiwzmQ"),
  channel("Teşkilat", "UCt8FO3MT1fWD-UI7hnutj8A"),
  channel("Kod Adı Kırlangıç", "UCluhV4XA-ZYg5BxoCgvphiA"),
  channel("Diriliş Ertuğrul", "UCrr2fV8yd6r8k-FZKGxDr9Q"),
  channel("Cennetin Çocukları", "UCUtWD0zOQwyaxvUxhNSR-ZQ"),
];

export function isYouTubeVideoId(value: string | null | undefined): value is string {
  return !!value && /^[A-Za-z0-9_-]{11}$/.test(value);
}

export function extractYouTubeVideoId(input: string | null | undefined): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (isYouTubeVideoId(trimmed)) return trimmed;

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./i, "").replace(/^m\./i, "").toLowerCase();
  if (host === "youtu.be") {
    const id = url.pathname.split("/").filter(Boolean)[0];
    return isYouTubeVideoId(id) ? id : null;
  }
  if (host === "youtube.com" || host === "youtube-nocookie.com" || host === "music.youtube.com") {
    if (url.pathname === "/watch") {
      const id = url.searchParams.get("v");
      return isYouTubeVideoId(id) ? id : null;
    }
    const parts = url.pathname.split("/").filter(Boolean);
    if (["embed", "shorts", "live", "v"].includes(parts[0])) {
      const id = parts[1];
      return isYouTubeVideoId(id) ? id : null;
    }
  }
  return null;
}

export function youtubeWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`;
}

export function youtubeEmbedUrl(videoId: string): string {
  return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`;
}

// Normalizes Turkish text to ASCII lowercase words (for title/episode matching).
export function normalizeTr(input: string): string {
  return (input || "")
    .replace(/İ/g, "i")
    .replace(/I/g, "i")
    .replace(/ı/g, "i")
    .replace(/Ş/g, "s")
    .replace(/ş/g, "s")
    .replace(/Ğ/g, "g")
    .replace(/ğ/g, "g")
    .replace(/Ç/g, "c")
    .replace(/ç/g, "c")
    .replace(/Ö/g, "o")
    .replace(/ö/g, "o")
    .replace(/Ü/g, "u")
    .replace(/ü/g, "u")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export type ParsedEpisodeTitle = {
  episodeNumber: number;
  seasonNumber: number | null;
};

// Parses Turkish upload titles such as:
// "Uzak Şehir 80. Bölüm", "Kızılcık Şerbeti 152. Bölüm | Tek Parça", "X 3. Sezon 1. Bölüm"
export function parseEpisodeInfoFromTitle(title: string): ParsedEpisodeTitle | null {
  const n = normalizeTr(title);
  if (!n) return null;

  const seasonMatch = n.match(/(?:^|\s)(\d{1,2})\s+sezon(?:\s|$)/);

  let episodeNumber: number | null = null;
  const epRegex = /(?:^|\s)(\d{1,4})\s+bolum(?:\s|$)/g;
  let m: RegExpExecArray | null;
  while ((m = epRegex.exec(n))) {
    episodeNumber = Number(m[1]);
  }
  if (episodeNumber == null) {
    const alt = n.match(/(?:^|\s)bolum\s+(\d{1,4})(?:\s|$)/);
    if (alt) episodeNumber = Number(alt[1]);
  }

  if (episodeNumber == null || !Number.isFinite(episodeNumber) || episodeNumber <= 0) return null;
  return {
    episodeNumber,
    seasonNumber: seasonMatch ? Number(seasonMatch[1]) : null,
  };
}

const NEGATIVE_TITLE_WORDS =
  /\b(fragman\w*|tanitim\w*|tanit\w*|ozet\w*|kisim\w*|kism\w*|klip\w*|klib\w*|sahne\w*|roportaj\w*|on izleme\w*|ilk bakis\w*|canli yayin\w*|yayin akisi\w*|kamera arkasi\w*|foto\w*|fotograf\w*|kare\w*|kesit\w*|shorts?)\b/;

// Rejects trailers, recaps, clips, split parts, photo galleries, shorts, etc.
// Allows "Tek Parça", "Full Bölüm", "4K", "Final", "Uzun Versiyon" full episodes.
export function isFullEpisodeTitle(title: string): boolean {
  const n = normalizeTr(title);
  if (!n) return false;
  if (NEGATIVE_TITLE_WORDS.test(n)) return false;
  if (n.includes("parca") && !n.includes("tek parca")) return false;
  return true;
}
