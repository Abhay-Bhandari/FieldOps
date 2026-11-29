import { copyFile } from "node:fs/promises";

await copyFile("dist/.vite/manifest.json", "dist/vite-manifest.json");

console.log("Vite manifest copied successfully.");
