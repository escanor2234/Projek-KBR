// Salin shell SPA (_shell.html) menjadi index.html agar Azure Static Web Apps
// melayani semua rute lewat navigationFallback ke /index.html.
import { copyFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const clientDir = resolve("dist/client");
const shell = resolve(clientDir, "_shell.html");
const index = resolve(clientDir, "index.html");

if (!existsSync(shell)) {
  console.error("dist/client/_shell.html tidak ditemukan; jalankan vite build dulu.");
  process.exit(1);
}

copyFileSync(shell, index);
console.log("SWA: dist/client/index.html siap dari _shell.html");
