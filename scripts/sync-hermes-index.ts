/**
 * sync-hermes-index.ts — Auto-updates the live file/route/model snapshot in
 * ~/.hermes/skills/garden-codebase-reference/references/file-index.md
 * so Hermes always has an up-to-date map of /home/ridoy/garden without re-scanning.
 */

import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, relative } from "node:path";
import { homedir } from "node:os";
import { execSync } from "node:child_process";

const ROOT = process.cwd();
const HERMES_SKILL_DIR = join(
  homedir(),
  ".hermes",
  "skills",
  "garden-codebase-reference"
);
const OUT_FILE = join(HERMES_SKILL_DIR, "references", "file-index.md");

async function walkFiles(dir: string, base = dir): Promise<string[]> {
  if (!existsSync(dir)) return [];
  const entries = await readdir(dir, { withFileTypes: true });
  const out: string[] = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...(await walkFiles(full, base)));
    } else if (entry.isFile()) {
      out.push(relative(base, full).replace(/\\/g, "/"));
    }
  }
  return out.sort();
}

function getLatestCommit(): string {
  try {
    return execSync("git log -1 --format='%h %s (%ci)'", {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["pipe", "pipe", "pipe"],
    }).trim();
  } catch {
    return "unknown";
  }
}

async function extractApiRoutes(apiFiles: string[]): Promise<string[]> {
  const routes: string[] = [];
  for (const rel of apiFiles) {
    if (!rel.endsWith("/route.ts") && rel !== "route.ts") continue;
    const full = join(ROOT, "src", "app", "api", rel);
    const code = await readFile(full, "utf8");
    const methods = [
      ...code.matchAll(/export\s+async\s+function\s+(GET|POST|PUT|PATCH|DELETE)\b/g),
    ].map((m) => m[1]);
    const routePath = "/api/" + rel.replace(/\/route\.ts$/, "");
    routes.push(`- \`${routePath}\` (${methods.join(", ") || "handler"}) — \`src/app/api/${rel}\``);
  }
  return routes;
}

async function extractPrismaModels(): Promise<string[]> {
  const schemaPath = join(ROOT, "prisma", "schema.prisma");
  if (!existsSync(schemaPath)) return [];
  const schema = await readFile(schemaPath, "utf8");
  return [...schema.matchAll(/^model\s+(\w+)\s+\{/gm)].map((m) => `- \`${m[1]}\``);
}

export async function syncHermesIndex(): Promise<boolean> {
  if (process.env.VERCEL || !existsSync(join(homedir(), ".hermes"))) {
    return false;
  }

  await mkdir(join(HERMES_SKILL_DIR, "references"), { recursive: true });

  const [appFiles, apiFiles, componentFiles, libFiles, scriptFiles, dataFiles, models] =
    await Promise.all([
      walkFiles(join(ROOT, "src", "app")),
      walkFiles(join(ROOT, "src", "app", "api")),
      walkFiles(join(ROOT, "src", "components")),
      walkFiles(join(ROOT, "src", "lib")),
      walkFiles(join(ROOT, "scripts")),
      walkFiles(join(ROOT, "src", "data")),
      extractPrismaModels(),
    ]);

  const apiRoutes = await extractApiRoutes(apiFiles);
  const nonApiAppFiles = appFiles.filter((f) => !f.startsWith("api/"));
  const updatedAt = new Date().toISOString();
  const commit = getLatestCommit();

  const md = `# Garden — Auto-Generated File & Route Index

> **Auto-generated** by \`scripts/sync-hermes-index.ts\` (runs automatically on \`bun run publish\` and \`bun run deploy\`).
> **Last Updated:** \`${updatedAt}\`
> **Latest Commit:** \`${commit}\`

## Prisma Models (\`prisma/schema.prisma\`)

${models.join("\n")}

## API Routes (${apiRoutes.length})

${apiRoutes.join("\n")}

## App Pages, Layouts & Metadata (${nonApiAppFiles.length})

${nonApiAppFiles.map((f) => `- \`src/app/${f}\``).join("\n")}

## Components (${componentFiles.length})

${componentFiles.map((f) => `- \`src/components/${f}\``).join("\n")}

## Libraries (${libFiles.length})

${libFiles.map((f) => `- \`src/lib/${f}\``).join("\n")}

## Scripts (${scriptFiles.length})

${scriptFiles.map((f) => `- \`scripts/${f}\``).join("\n")}

## Static Data (${dataFiles.length})

${dataFiles.map((f) => `- \`src/data/${f}\``).join("\n")}
`;

  await writeFile(OUT_FILE, md, "utf8");
  return true;
}

if (import.meta.main) {
  syncHermesIndex()
    .then((ok) => {
      if (ok) {
        console.log(`  ✓ synced Hermes file index -> ${OUT_FILE}`);
      } else {
        console.log("  (Hermes index sync skipped)");
      }
    })
    .catch((err) => {
      console.error("  ✗ sync-hermes-index failed:", err);
      process.exit(1);
    });
}
