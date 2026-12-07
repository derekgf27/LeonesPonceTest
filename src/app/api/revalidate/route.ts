import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";

type WebhookPayload = { _type: string; slug?: { current?: string } };

// Configure in sanity.io/manage > API > Webhooks:
//   URL: https://<domain>/api/revalidate, trigger on create/update/delete,
//   projection: {_type, slug}, secret: SANITY_REVALIDATE_SECRET
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return new Response("Missing SANITY_REVALIDATE_SECRET", { status: 500 });

  const { isValidSignature, body } = await parseBody<WebhookPayload>(req, secret, true);
  if (!isValidSignature) return new Response("Invalid signature", { status: 401 });
  if (!body?._type) return new Response("Bad request", { status: 400 });

  const tags = [body._type];
  if (body.slug?.current) tags.push(`${body._type}:${body.slug.current}`);
  for (const tag of tags) revalidateTag(tag, "max");

  return Response.json({ revalidated: tags, now: Date.now() });
}
