# Changelog

All notable changes to idiary are documented here.

## [1.2.3] — 2026-12-03

### Added
- Photo attachments: up to nine images per entry, locally compressed and stored in IndexedDB.
- Photo gallery in the reading view with a full-screen image viewer.
- Photo-aware AI summaries powered by the DeepSeek vision model.
- Ambient music player with three original tracks and local audio import.
- Expandable glass mini-player and full player sheet.
- New application icon.

### Changed
- The interface now uses the system font; the writing editor keeps optional serif and monospace font choices.
- New blue-gradient liquid-glass palette across navigation, controls, cards and playback.
- Removed the in-app wordmark from the home header to preserve vertical space.
- Reworked the reading and writing layouts around photo content.

### Fixed
- Photo-only entries can be saved, opened and summarised correctly.
- File picker supports selecting multiple images or audio files on Android.
- Bundled audio is served with HTTP range support for seeking.
