# Nuvio Torrent Provider Boilerplate

Minimal learning starter for a Nuvio JavaScript provider returning **authorized**
BitTorrent sources to Nuvio's native playback path.

## What it does
- Demonstrates the manifest and `getStreams(tmdbId, mediaType, season, episode)` interface.
- Returns `infoHash` and optional `fileIdx`.
- Leaves torrent downloading, peer discovery, buffering and playback to Nuvio's native engine.

## Setup
1. Replace `DEMO_TMDB_ID` and `DEMO_INFO_HASH` in `providers/authorized-torrent-demo.js`.
2. Use a legally distributable test torrent and verify that its swarm is active.
3. Set `DEMO_FILE_INDEX` only after inspecting the torrent's file list.
4. Host the repository on GitHub.
5. Add the raw `manifest.json` URL in Nuvio Plugins, refresh, and enable the provider.
6. Search for the matching TMDB title.

## Architecture
Nuvio title ID -> provider `getStreams()` -> `{ infoHash, fileIdx }` -> Nuvio native torrent engine -> playback-aware download -> local HTTP range stream -> Nuvio player.

## Debugging
- Repository should show one provider, not zero.
- Provider must be enabled and support the media type.
- TMDB ID must match exactly.
- Info hash must be 40 hexadecimal characters, not a magnet URL.
- A torrent with no seeders may not complete.
- Confirm the selected file is a video, not subtitles or sample files.
- The installed Nuvio build must include native torrent playback.

## Study links
- Nuvio Engine: https://github.com/NuvioMedia/nuvio-engine
- NuvioTV: https://github.com/NuvioMedia/NuvioTV
- libtorrent add-torrent API: https://libtorrent.org/reference-Add_Torrent.html
- libtorrent streaming scheduling: https://libtorrent.org/streaming.html
- libtorrent session API: https://libtorrent.org/reference-Session.html

Nuvio Engine is under active development; check its current API before coding against it.
