const ORIGIN = "https://www.gamoventure.in";
const HOST = "www.gamoventure.in";
const KEY = "f7826e605d9c45129068f430bcae777a";
const KEY_LOCATION = `${ORIGIN}/${KEY}.txt`;
const SITEMAP_URL = `${ORIGIN}/sitemap.xml`;
const ENDPOINT = "https://api.indexnow.org/indexnow";

async function main() {
  const keyResponse = await fetch(KEY_LOCATION);
  if (!keyResponse.ok) {
    throw new Error(`Key file check failed (${keyResponse.status}) at ${KEY_LOCATION}. Deploy first.`);
  }
  const liveKey = (await keyResponse.text()).trim();
  if (liveKey !== KEY) {
    throw new Error(`Key file mismatch at ${KEY_LOCATION}.`);
  }

  const sitemapResponse = await fetch(SITEMAP_URL);
  if (!sitemapResponse.ok) {
    throw new Error(`Could not fetch ${SITEMAP_URL} (${sitemapResponse.status}).`);
  }
  const xml = await sitemapResponse.text();
  const urlList = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1].trim()).filter(Boolean);

  if (urlList.length === 0) {
    throw new Error(`No URLs found in ${SITEMAP_URL}.`);
  }

  const submission = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList,
    }),
  });

  if (!submission.ok) {
    const body = await submission.text();
    throw new Error(`IndexNow submission failed (${submission.status}): ${body}`);
  }

  console.log(`IndexNow accepted ${urlList.length} URLs (HTTP ${submission.status}).`);
  for (const url of urlList) {
    console.log(` - ${url}`);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
