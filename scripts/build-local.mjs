import { copyFile, mkdir, readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const output = join(root, "dist", "local");
const files = [
  "manifest.json",
  "background.js",
  "diagnostics.js",
  "replay.js",
  "evidence.js",
  "popup.html",
  "popup.css",
  "popup.js",
  "progress-panel.js",
  "classification.js",
  "zip.js",
  "icons/diagnostics-16.png",
  "icons/diagnostics-32.png",
  "icons/diagnostics-48.png",
  "icons/diagnostics-128.png",
];

for (const file of files) {
  const destination = join(output, file);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(join(root, file), destination);
}

const { version } = JSON.parse(await readFile(join(output, "manifest.json"), "utf8"));
console.log(`Local extension v${version}: ${output}`);
