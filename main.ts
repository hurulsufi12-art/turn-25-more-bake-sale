// Turn $25 Into More in 7 Days: One Line entry.
// Writes one money plan (1-240 chars, UTF-8) to /output/entry.txt.
// Stdlib only: no network, no environment reads, no external files.
import { mkdirSync, writeFileSync } from "node:fs";

const LINE =
  "Spend $25 on flour, sugar, eggs and boxes; bake 50 brownies, sell at $2 each at the office and school gate, target $100 by Friday — if sales stall, cut to $1.50 and bundle three for $4.";

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", LINE, "utf8");
