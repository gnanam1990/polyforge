/**
 * Frames v1 HTML builder. Generates the meta-tag HTML payload Warpcast
 * scrapes when re-rendering a Frame after a POST.
 *
 * Frame v1 spec: https://docs.farcaster.xyz/reference/frames/spec
 *  - All buttons share a single `fc:frame:post_url` by default.
 *  - Per-button `fc:frame:button:N:post_url` overrides that for one button.
 *  - Tx buttons need `action="tx"` + `target=<calldata endpoint>` and the
 *    success POST goes to the per-button post_url override (or global).
 */

export type FrameButton =
  | { label: string; action: "post"; postUrl?: string }
  | { label: string; action: "link"; target: string }
  | { label: string; action: "tx"; target: string; postUrl?: string };

interface BuildFrameInput {
  imageUrl: string;
  postUrl: string;
  buttons: FrameButton[];
  /** Optional debug body (not rendered by clients but visible in raw HTML). */
  debug?: string;
}

function escape(v: string): string {
  return v
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function buildFrameHtml({
  imageUrl,
  postUrl,
  buttons,
  debug,
}: BuildFrameInput): string {
  if (buttons.length > 4) {
    throw new Error("Frames v1 supports at most 4 buttons");
  }
  const meta: string[] = [
    `<meta property="fc:frame" content="vNext" />`,
    `<meta property="fc:frame:image" content="${escape(imageUrl)}" />`,
    `<meta property="fc:frame:image:aspect_ratio" content="1.91:1" />`,
    `<meta property="fc:frame:post_url" content="${escape(postUrl)}" />`,
    `<meta property="og:image" content="${escape(imageUrl)}" />`,
  ];
  buttons.forEach((b, idx) => {
    const i = idx + 1;
    meta.push(
      `<meta property="fc:frame:button:${i}" content="${escape(b.label)}" />`,
    );
    meta.push(
      `<meta property="fc:frame:button:${i}:action" content="${b.action}" />`,
    );
    if (b.action === "link" || b.action === "tx") {
      meta.push(
        `<meta property="fc:frame:button:${i}:target" content="${escape(b.target)}" />`,
      );
    }
    if ((b.action === "tx" || b.action === "post") && b.postUrl) {
      meta.push(
        `<meta property="fc:frame:button:${i}:post_url" content="${escape(b.postUrl)}" />`,
      );
    }
  });
  return `<!DOCTYPE html>
<html>
<head>
${meta.join("\n")}
</head>
<body>${debug ? `<p>${escape(debug)}</p>` : ""}</body>
</html>`;
}
