import { ensureDatabaseIndexes } from "@/lib/db/indexes";
import { getSiteSettings } from "@/lib/db/settings";

async function main() {
  await ensureDatabaseIndexes();
  await getSiteSettings();
  console.log("SOHFAN MongoDB indexes and default settings initialized.");
  process.exit(0);
}

main().catch((err) => {
  console.error("Failed to initialize database:", err);
  process.exit(1);
});
