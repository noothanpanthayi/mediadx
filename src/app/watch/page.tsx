export const dynamic = "force-dynamic";

import { unstable_noStore } from "next/cache";
import { query } from "../lib/db";
import WatchRadio from "./WatchRadio";

export default async function WatchPage() {
  unstable_noStore();
  const stations = await query(
    "select * from radio where approved='y' order by priority",
  );

  return <WatchRadio stations={stations} />;
}
