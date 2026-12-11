/**
 * Pre-launch page ("Muy pronto"). While `gated` is true, visitors get src/app/muy-pronto at every address;
 * anyone signed in to the Panel (/publicar) sees the real site.
 * To launch: set `gated` to false and push (live in about 3 minutes).
 */
export const LAUNCH = {
  gated: true,
};

/** The deploy's own check (deploy/release.sh) calls the app directly and must see the real site, not a 503. */
const DEPLOY_CHECK_HOST = "127.0.0.1:3000";

/** Whether a request gets the pre-launch page. */
export function showsPrelaunch({ gated, host, signedIn }: { gated: boolean; host: string | null; signedIn: boolean }) {
  return gated && !signedIn && host !== DEPLOY_CHECK_HOST;
}
