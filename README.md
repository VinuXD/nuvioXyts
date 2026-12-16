# Nuvio Public-Domain Movie Provider

Dynamic Nuvio movie provider that uses the requested TMDB ID to search Internet
Archive for playable MP4, M4V, or MOV files explicitly marked with a Creative
Commons public-domain license.

## What it does
- Resolves the movie title from TMDB, then searches Internet Archive using that title.
- Returns matching direct HTTPS video URLs so Nuvio can play them without torrent setup.
- Restricts results to the Public Domain Mark 1.0 and CC0 1.0 licenses; items without
  an explicit matching license are excluded.

## Setup
1. Host the repository on GitHub.
2. Add the raw `manifest.json` URL in Nuvio Plugins, refresh, and enable the provider.
3. Open a movie with a TMDB ID; matching public-domain Internet Archive sources are listed.

## Architecture
Nuvio TMDB movie ID -> TMDB title -> public-domain Internet Archive search -> direct HTTPS video URL -> Nuvio player.

## Debugging
- Repository should show one provider, not zero.
- Provider must be enabled and support the media type.
- The movie must resolve through TMDB and have a matching Internet Archive item.
- The item's indexed and fetched metadata must contain a supported public-domain license URL.
- Only direct MP4, M4V, and MOV files are returned.
- Internet Archive availability and direct playback depend on the item's files and network.

## Study links
- NuvioTV: https://github.com/NuvioMedia/NuvioTV
- Internet Archive Advanced Search: https://archive.org/advancedsearch.php
- Internet Archive Metadata API: https://archive.org/developers/md_read.html
