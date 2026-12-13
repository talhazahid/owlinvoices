import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://owlinvoices.com",
  trailingSlash: "ignore",
  devToolbar: {
    enabled: false
  },
  vite: {
    server: {
      proxy: {},
      port: 4322,
    },
  },
});
