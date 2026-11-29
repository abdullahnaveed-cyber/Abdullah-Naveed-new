// Fails the production build if placeholder markers remain in content that ships.
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, extname } from "node:path";

const MARK = "[" + "TODO"; // built at runtime so this file never matches itself
const roots = ["app", "components", "data", "content", "lib", "public/llms.txt"];
const exts = new Set([".ts", ".tsx", ".mdx", ".md", ".txt", ".json"]);
const hits = [];

function scan(path) {
  if (!existsSync(path)) return;
  const st = statSync(path);
  if (st.isDirectory()) return readdirSync(path).forEach((f) => scan(join(path, f)));
  if (!exts.has(extname(path))) return;
  readFileSync(path, "utf8").split("\n").forEach((line, i) => {
    if (line.includes(MARK)) hits.push(`${path}:${i + 1}  ${line.trim().slice(0, 90)}`);
  });
}
roots.forEach(scan);

const strict = process.env.STRICT_TODO_CHECK === "true" || process.env.VERCEL_ENV === "production";
if (hits.length === 0) {
  console.log("check-todo: no placeholder markers found.");
} else if (strict) {
  console.error(`check-todo: ${hits.length} placeholder marker(s) block this production build:\n` + hits.join("\n"));
  process.exit(1);
} else {
  console.warn(`check-todo: ${hits.length} placeholder marker(s) remain (warning only; will block production):\n` + hits.join("\n"));
}
