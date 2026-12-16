const assert = require("node:assert/strict");
const provider = require("../providers/public-domain-movies.js");

global.TMDB_API_KEY = "test-key";

const publicDomainMark = "http://creativecommons.org/publicdomain/mark/1.0/";
const publicDomainZero = "http://creativecommons.org/publicdomain/zero/1.0/";
let requests = [];

global.fetch = async (url) => {
  requests.push(url);
  if (url.startsWith("https://api.themoviedb.org/3/movie/")) {
    return jsonResponse({ title: "Test Film", original_title: "Test Film", release_date: "1930-01-01" });
  }
  if (url.startsWith("https://archive.org/advancedsearch.php")) {
    const query = decodeURIComponent(url);
    if (query.includes(publicDomainMark)) {
      return jsonResponse({
        response: {
          docs: [
            { identifier: "public-film", title: "Test Film", licenseurl: publicDomainMark },
            { identifier: "unverified-film", title: "Test Film", licenseurl: "https://example.test/license" }
          ]
        }
      });
    }
    if (query.includes(publicDomainZero)) {
      return jsonResponse({ response: { docs: [] } });
    }
  }
  if (url === "https://archive.org/metadata/public-film") {
    return jsonResponse({
      metadata: { title: "Test Film", licenseurl: publicDomainMark },
      files: [
        { name: "Test Film 720p.mp4", size: "10485760", format: "MPEG4" },
        { name: "captions.srt", size: "1000", format: "SubRip" },
        { name: "private.mp4", size: "1000", private: "true" }
      ]
    });
  }
  throw new Error("Unexpected request URL: " + url);
};

function jsonResponse(body) {
  return { ok: true, status: 200, json: async () => body };
}

async function main() {
  const streams = await provider.getStreams("tmdb:12345", "movie", null, null);
  assert.equal(streams.length, 1);
  assert.equal(streams[0].title, "Test Film");
  assert.equal(streams[0].url, "https://archive.org/download/public-film/Test%20Film%20720p.mp4");
  assert.equal(streams[0].quality, "720p");
  assert.equal(streams[0].size, "10 MB");
  assert.equal(streams[0].provider, "Public Domain Movies");
  assert.equal(requests.filter((url) => url.startsWith("https://archive.org/metadata/")).length, 1);

  const requestCount = requests.length;
  assert.deepEqual(await provider.getStreams("12345", "tv", null, null), []);
  assert.equal(requests.length, requestCount);
  assert.equal(provider.isPublicDomainLicense(publicDomainMark), true);
  assert.equal(provider.isPublicDomainLicense("https://creativecommons.org/licenses/by/4.0/"), false);
  assert.equal(provider.qualityFromFilename("feature_1080p.mp4"), "1080p");
  console.log("provider tests passed");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
