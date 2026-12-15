import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  vite: {
    server: {
      proxy: {
        "/api": "http://127.0.0.1:8000",
      },
    },
  },
  // Azure Static Web Apps hanya melayani file statis, jadi UI dibangun sebagai SPA.
  tanstackStart: { spa: { enabled: true } },
  nitro: false,
});
