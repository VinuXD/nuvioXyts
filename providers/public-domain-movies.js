// Dynamic public-domain movie provider using TMDB titles and Internet Archive files.
// Only items explicitly marked with a Creative Commons public-domain license are returned.

var INTERNET_ARCHIVE_SEARCH = "https://archive.org/advancedsearch.php";
var INTERNET_ARCHIVE_METADATA = "https://archive.org/metadata/";
var INTERNET_ARCHIVE_DOWNLOAD = "https://archive.org/download/";
var PUBLIC_DOMAIN_LICENSES = [
  "http://creativecommons.org/publicdomain/mark/1.0/",
  "http://creativecommons.org/publicdomain/zero/1.0/"
];
var MAX_SEARCH_RESULTS_PER_LICENSE = 8;
var MAX_STREAMS = 20;

function normalizedText(value) {
  return String(value || "").trim().toLowerCase();
}

function isPublicDomainLicense(value) {
  return PUBLIC_DOMAIN_LICENSES.indexOf(String(value || "").trim()) !== -1;
}

function getTmdbApiKey() {
  return typeof TMDB_API_KEY === "string" ? TMDB_API_KEY.trim() : "";
}

function getMovieTitle(tmdbId) {
  var apiKey = getTmdbApiKey();
  if (!apiKey) {
    return Promise.reject(new Error("Nuvio did not provide a TMDB API key."));
  }

  var url = "https://api.themoviedb.org/3/movie/" + encodeURIComponent(tmdbId)
    + "?api_key=" + encodeURIComponent(apiKey);
  return fetchJson(url).then(function (movie) {
    var title = String(movie.title || movie.original_title || "").trim();
    if (!title) throw new Error("TMDB returned no movie title for " + tmdbId + ".");
    return { title: title };
  });
}

function fetchJson(url) {
  return fetch(url).then(function (response) {
    if (!response.ok) {
      throw new Error("Request failed (" + response.status + "): " + url);
    }
    return response.json();
  });
}

function escapeSearchPhrase(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function searchInternetArchive(title, license) {
  var query = 'mediatype:movies AND licenseurl:"' + license
    + '" AND title:"' + escapeSearchPhrase(title) + '"';
  var url = INTERNET_ARCHIVE_SEARCH + "?q=" + encodeURIComponent(query)
    + "&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=licenseurl"
    + "&rows=" + MAX_SEARCH_RESULTS_PER_LICENSE + "&page=1&output=json";
  return fetchJson(url).then(function (result) {
    var docs = result && result.response && result.response.docs;
    return Array.isArray(docs) ? docs : [];
  });
}

function videoFiles(metadata) {
  var files = metadata && metadata.files;
  if (!Array.isArray(files)) return [];
  return files.filter(function (file) {
    if (!file || typeof file.name !== "string") return false;
    if (String(file.private || "").toLowerCase() === "true") return false;
    return /\.(mp4|m4v|mov)$/i.test(file.name);
  });
}

function encodeArchivePath(value) {
  return String(value).split("/").map(encodeURIComponent).join("/");
}

function formatSize(bytes) {
  var size = Number(bytes);
  if (!isFinite(size) || size <= 0) return "";
  if (size >= 1024 * 1024 * 1024) return (size / (1024 * 1024 * 1024)).toFixed(1) + " GB";
  return Math.round(size / (1024 * 1024)) + " MB";
}

function qualityFromFilename(filename) {
  var match = String(filename).match(/(?:^|[\s._-])(2160|1440|1080|720|576|480|360)p(?:[\s._-]|$)/i);
  return match ? match[1] + "p" : "Unknown";
}

function loadArchiveItem(doc, searchedTitle) {
  var identifier = String(doc && doc.identifier || "").trim();
  if (!identifier || !/^[a-zA-Z0-9._-]+$/.test(identifier)) return Promise.resolve([]);
  if (!isPublicDomainLicense(doc.licenseurl)) return Promise.resolve([]);

  return fetchJson(INTERNET_ARCHIVE_METADATA + encodeURIComponent(identifier)).then(function (item) {
    var itemMetadata = item && item.metadata;
    if (!itemMetadata || !isPublicDomainLicense(itemMetadata.licenseurl)) return [];

    var title = String(itemMetadata.title || doc.title || searchedTitle).trim();
    return videoFiles(item).map(function (file) {
      var fileUrl = INTERNET_ARCHIVE_DOWNLOAD + encodeURIComponent(identifier)
        + "/" + encodeArchivePath(file.name);
      var stream = {
        name: title + " - " + qualityFromFilename(file.name),
        title: title,
        url: fileUrl,
        quality: qualityFromFilename(file.name),
        type: "movie",
        provider: "Public Domain Movies"
      };
      var size = formatSize(file.size);
      if (size) stream.size = size;
      return stream;
    });
  }).catch(function (error) {
    console.warn("[Public Domain Movies] Could not inspect Internet Archive item "
      + identifier + ": " + error.message);
    return [];
  });
}

function getStreams(tmdbId, mediaType, season, episode) {
  if (normalizedText(mediaType) !== "movie") return Promise.resolve([]);

  var id = String(tmdbId || "").trim().replace(/^tmdb:/i, "");
  if (!/^\d+$/.test(id)) return Promise.resolve([]);

  return getMovieTitle(id).then(function (movie) {
    return Promise.all(PUBLIC_DOMAIN_LICENSES.map(function (license) {
      return searchInternetArchive(movie.title, license);
    })).then(function (results) {
      var docs = [];
      results.forEach(function (list) {
        list.forEach(function (doc) {
          if (doc && isPublicDomainLicense(doc.licenseurl)) docs.push(doc);
        });
      });

      var seen = {};
      docs = docs.filter(function (doc) {
        var identifier = String(doc.identifier || "");
        if (!identifier || seen[identifier]) return false;
        seen[identifier] = true;
        return true;
      });
      return Promise.all(docs.map(function (doc) {
        return loadArchiveItem(doc, movie.title);
      })).then(function (streamLists) {
        var streams = [];
        streamLists.forEach(function (list) {
          list.forEach(function (stream) {
            if (streams.length < MAX_STREAMS) streams.push(stream);
          });
        });
        if (streams.length === 0) {
          console.info("[Public Domain Movies] No explicitly public-domain direct video files found for "
            + movie.title + ".");
        }
        return streams;
      });
    });
  }).catch(function (error) {
    console.error("[Public Domain Movies] Search failed: " + error.message);
    return [];
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    getStreams: getStreams,
    isPublicDomainLicense: isPublicDomainLicense,
    qualityFromFilename: qualityFromFilename
  };
}
