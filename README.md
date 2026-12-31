# Global TV Pro

A Windows desktop IPTV player built with Tauri 2, React, TypeScript and HLS.js.

## Project status

This is the initial application foundation. It does not bundle or provide television streams. Add playlists from sources you are legally authorized to access.

## Features planned

- M3U/M3U8 playlist import
- Search and channel grouping
- HLS playback with reconnect support
- Favorites and recent channels
- EPG integration
- Optional adult-category lock with an age confirmation and PIN
- Windows installer builds through GitHub Actions

Adult-category support is intended only for lawful, licensed streams and adults where permitted by local law.

## Development

Requirements: Node.js 20+, Rust stable, and the Tauri 2 prerequisites for Windows.

```bash
npm install
npm run tauri dev
```

Build locally:

```bash
npm run tauri build
```

The Windows build workflow is in `.github/workflows/windows.yml`.
