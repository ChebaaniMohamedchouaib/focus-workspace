/// <reference lib="webworker" />
import { defaultCache } from "@serwist/next/worker";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { Serwist } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const revision = crypto.randomUUID();
const additionalPrecache = [
  { url: "/", revision },
  { url: "/agenda", revision },
  { url: "/notes", revision },
  { url: "/tasks", revision },
  { url: "/settings", revision },
  { url: "/manifest.json", revision },
  { url: "/icon-192x192.png", revision },
  { url: "/icon-512x512.png", revision }
];

const serwist = new Serwist({
  precacheEntries: [...(self.__SW_MANIFEST || []), ...additionalPrecache, { url: "/~offline", revision }],
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: defaultCache,
  fallbacks: {
    entries: [
      {
        url: "/~offline",
        matcher({ request }) {
          return request.destination === "document";
        },
      },
    ],
  },
});

serwist.addEventListeners();
