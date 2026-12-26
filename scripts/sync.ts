import { syncTurkishSeriesCatalog, syncRecentEpisodes, syncMissingEpisodes, syncRatingsAndPopularity } from "../src/lib/sync";
import { syncYouTubeOfficialVideos } from "../src/lib/youtube-sync";

function ensureNoSyncErrors(label: string, errors: number) {
  if (errors > 0) {
    throw new Error(`${label} finished with ${errors} season errors; see the sync log for details.`);
  }
}

async function main() {
  const type = (process.argv[2] || "series").toLowerCase();
  console.log(`Starting sync: ${type}`);

  if (type === "episodes") {
    const result = await syncRecentEpisodes();
    console.log(result);
  } else if (type === "episodes-all") {
    const maxSeasons = Number(process.argv[3] || 0);
    const result = await syncMissingEpisodes(maxSeasons);
    console.log(result);
    ensureNoSyncErrors("Full episode backfill", result.errors);
  } else if (type === "ratings") {
    const result = await syncRatingsAndPopularity();
    console.log(result);
  } else if (type === "youtube") {
    const result = await syncYouTubeOfficialVideos();
    console.log(result);
  } else if (type === "all") {
    console.log(await syncTurkishSeriesCatalog(5));
    console.log(await syncRecentEpisodes());
    const backfillResult = await syncMissingEpisodes();
    console.log(backfillResult);
    ensureNoSyncErrors("Full episode backfill", backfillResult.errors);
    console.log(await syncRatingsAndPopularity());
    console.log(await syncYouTubeOfficialVideos());
  } else {
    const result = await syncTurkishSeriesCatalog(5);
    console.log(result);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
