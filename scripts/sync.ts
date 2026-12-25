import { syncTurkishSeriesCatalog, syncRecentEpisodes, syncMissingEpisodes, syncRatingsAndPopularity } from "../src/lib/sync";

async function main() {
  const type = (process.argv[2] || "series").toLowerCase();
  console.log(`Starting sync: ${type}`);

  if (type === "episodes") {
    const result = await syncRecentEpisodes();
    console.log(result);
  } else if (type === "episodes-all") {
    const maxSeasons = Number(process.argv[3] || 1000);
    const result = await syncMissingEpisodes(maxSeasons);
    console.log(result);
  } else if (type === "ratings") {
    const result = await syncRatingsAndPopularity();
    console.log(result);
  } else if (type === "all") {
    console.log(await syncTurkishSeriesCatalog(5));
    console.log(await syncRecentEpisodes());
    console.log(await syncMissingEpisodes());
    console.log(await syncRatingsAndPopularity());
  } else {
    const result = await syncTurkishSeriesCatalog(5);
    console.log(result);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
