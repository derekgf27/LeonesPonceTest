import { createClient } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId } from "./env";

export const client = isSanityConfigured
  ? // No CDN: the site caches per tag and refreshes on publish, so reads must be fresh at that moment.
  createClient({ projectId, dataset, apiVersion, useCdn: false, perspective: "published" })
  : null;
