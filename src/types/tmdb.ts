export type TmdbGenre = { id: number; name: string };
export type TmdbNetwork = { id: number; name: string; logo_path: string | null; origin_country: string };
export type TmdbCompany = { id: number; name: string; origin_country: string };

export type TmdbTvListItem = {
  id: number;
  name: string;
  original_name: string;
  original_language: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date?: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  genre_ids?: number[];
  origin_country?: string[];
};

export type TmdbPagedResponse<T> = {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
};

export type TmdbVideo = {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
  published_at?: string;
};

export type TmdbCast = {
  id: number;
  name: string;
  character?: string;
  profile_path: string | null;
  order?: number;
  known_for_department?: string;
};

export type TmdbEpisode = {
  id: number;
  name: string;
  overview: string;
  air_date: string | null;
  episode_number: number;
  season_number: number;
  still_path: string | null;
  runtime: number | null;
  vote_average: number;
  vote_count: number;
};

export type TmdbSeason = {
  id: number;
  name: string;
  overview: string;
  air_date: string | null;
  episode_count: number;
  poster_path: string | null;
  season_number: number;
  episodes?: TmdbEpisode[];
};

export type TmdbTvDetails = {
  id: number;
  name: string;
  original_name: string;
  original_language: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string | null;
  last_air_date: string | null;
  status: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  number_of_seasons: number;
  number_of_episodes: number;
  episode_run_time: number[];
  genres: TmdbGenre[];
  networks: TmdbNetwork[];
  production_countries: { iso_3166_1: string; name: string }[];
  origin_country: string[];
  seasons: TmdbSeason[];
  next_episode_to_air: TmdbEpisode | null;
  last_episode_to_air: TmdbEpisode | null;
  videos?: { results: TmdbVideo[] };
  credits?: { cast: TmdbCast[] };
};

export type TmdbDiscoverTvParams = {
  page?: number;
  language?: string;
  sort_by?: string;
  with_original_language?: string;
  with_origin_country?: string;
  first_air_date_year?: number;
  "first_air_date.gte"?: string;
  "first_air_date.lte"?: string;
  with_status?: string;
  "vote_average.gte"?: number;
  "vote_count.gte"?: number;
};
