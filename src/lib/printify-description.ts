export type ProductDescription = { about: string; features: string; care: string };

/** Printify descriptions can include basic HTML; strip scripts/handlers. */
function sanitize(html: string) {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+\s*=\s*(['"]).*?\1/gi, "")
    .replace(/\son\w+\s*=\s*[^\s>]+/gi, "")
    .replace(/javascript:/gi, "");
}

const trimBreaks = (html: string) => html.replace(/^(?:\s|<br\s*\/?>)+|(?:\s|<br\s*\/?>)+$/gi, "");

/** Splits "…<br/>Product features<br/>- …<br/>Care instructions<br/>- …" into parts; anything else stays in `about`. */
export function splitDescription(html: string): ProductDescription {
  const out: ProductDescription = { about: "", features: "", care: "" };
  let target: keyof ProductDescription = "about";
  for (const part of sanitize(html).split(/(<br\s*\/?>\s*(?:Product features|Care instructions):?\s*<br\s*\/?>)/i)) {
    if (/^<br\s*\/?>\s*Product features/i.test(part)) target = "features";
    else if (/^<br\s*\/?>\s*Care instructions/i.test(part)) target = "care";
    else out[target] += part;
  }
  return { about: trimBreaks(out.about), features: trimBreaks(out.features), care: trimBreaks(out.care) };
}
