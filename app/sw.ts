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

const safeRevision =
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}`;

const manifestEntries = self.__SW_MANIFEST || [];
const manifestUrls = new Set(
  manifestEntries.map((entry) => (typeof entry === "string" ? entry : entry.url))
);

const routesToPrecache = [
  "/",
  "/agenda",
  "/notes",
  "/tasks",
  "/settings",
  "/~offline",
];

const additionalPrecache: PrecacheEntry[] = routesToPrecache
  .filter((url) => !manifestUrls.has(url))
  .map((url) => ({
    url,
    revision: safeRevision,
  }));

const serwist = new Serwist({
  precacheEntries: [...manifestEntries, ...additionalPrecache],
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
