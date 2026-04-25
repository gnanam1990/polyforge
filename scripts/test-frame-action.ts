#!/usr/bin/env tsx
// Run: npx tsx scripts/test-frame-action.ts

const ADDRESS = "0xD0Df6E336F24CF00F01644D03A8c1e7339F0466C";
const ACTION_URL = `http://localhost:3001/api/frame/${ADDRESS}/action`;

async function main() {
  console.log("POSTing to:", ACTION_URL);

  const response = await fetch(ACTION_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      untrustedData: { buttonIndex: 2, fid: 1, timestamp: Date.now() },
      trustedData: { messageBytes: "0xfake" },
    }),
  });

  console.log("Status:", response.status);
  console.log("Content-Type:", response.headers.get("content-type"));
  const text = await response.text();
  console.log("Body (first 500 chars):", text.slice(0, 500));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
