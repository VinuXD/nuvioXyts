// Nuvio torrent-provider starter.
// Use only torrents you own or are authorized to access.
// Nuvio's native engine handles the torrent session and playback.

var DEMO_TMDB_ID = "c17c42852cbe10d406cf8a60352943e6";
var DEMO_INFO_HASH = "3a85853639bd2216ab0b61ca990cf146f8a3c947";
var DEMO_FILE_INDEX = 0; // Set only after inspecting the torrent file list.

function isValidInfoHash(value) {
  return typeof value === "string" && /^[a-fA-F0-9]{40}$/.test(value);
}

function getStreams(tmdbId, mediaType, season, episode) {
  if (mediaType !== "movie") return Promise.resolve([]);
  var id = String(tmdbId || "").replace(/^tmdb:/i, "");
  if (id !== DEMO_TMDB_ID) return Promise.resolve([]);
  if (!isValidInfoHash(DEMO_INFO_HASH)) {
    console.error("[Torrent Demo] Configure a valid 40-character info hash.");
    return Promise.resolve([]);
  }

  var stream = {
    name: "Authorized torrent test",
    title: "Authorized test source",
    infoHash: DEMO_INFO_HASH,
    type: "torrent",
    quality: "Unknown"
  };
  if (typeof DEMO_FILE_INDEX === "number" && DEMO_FILE_INDEX >= 0) {
    stream.fileIdx = DEMO_FILE_INDEX;
  }
  return Promise.resolve([stream]);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { getStreams: getStreams, isValidInfoHash: isValidInfoHash };
}
