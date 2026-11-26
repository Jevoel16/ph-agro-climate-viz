// Copies the ITD112 PNGs into public/ so dashboard/ and outputs/ stay the single source
import { cpSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const target = join(root, "web", "public", "itd112");

for (const tool of ["r", "python"]) {
  const source = join(root, "outputs", tool);
  if (!existsSync(source)) {
    // On Vercel this means the root-directory setting hides outputs/, so fail rather than deploy empty panels
    if (process.env.VERCEL) {
      console.error(`copy-charts: ${source} is missing. Turn on "Include files outside the root directory" in Vercel.`);
      process.exit(1);
    }
    console.warn(`copy-charts: ${source} is missing, the ITD112 page will show empty panels`);
    continue;
  }
  mkdirSync(join(target, tool), { recursive: true });
  cpSync(source, join(target, tool), { recursive: true });
}
