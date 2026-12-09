import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Sin caché incremental: todas las pantallas de la app son dinámicas.
export default defineCloudflareConfig({});
