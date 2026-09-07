# Verification — 2026-09-05

## Build and assets

- TypeScript and Vite production build passed after the final code changes.
- Prettier checks and `git diff --check` passed.
- The finished production bundle was tested at `http://127.0.0.1:4174/`.
- Both landscape images loaded; the final in-app preview reported no console errors or warnings.

## Interactive landscape

The experience was visually checked in Chrome at 1366 × 900 and 390 × 844, then in the in-app browser at 320 × 760 and 1024 × 768. These are responsive viewport checks, not physical-device tests. Measured document dimensions matched the viewport at all four sizes, without horizontal overflow.

- The landscape fills the screen, with no field-station branding or props.
- Day and Night change the background image and project-window palette. The remembered night setting was retained on reload and when reopening the production page.
- Rain and fog layers update independently of the time of day.
- The wide layout leaves the cabin and campfire visible to the left of the controls; the smaller-laptop layout groups the controls at the right.
- Just the view hides the interface. Escape restores it and focuses its original button.
- At zero volume, the ambient generator remained in its playing state across a new composition, weather change, day/night switch, interface hide, and restore. Stop then returned it to its off state.
- The sound panel focuses Warmth when opened. A keyboard arrow changed Warmth from 62 to 63. Escape closed the panel and restored focus to Open sound settings.
- The expanded phone sound panel stayed within the viewport.

## Project windows

- The Work collection and About window open correctly, including at 320px wide.
- Rainpane, Alicante Archive, and Prime Bloom details open with their media and links retained.
- Rainpane’s Focus clarity selection loaded the correct MP4 with video readyState 4.
- Escape from a project returned focus to Work in the main navigation.
- Project windows remained visible with scene motion paused (computed opacity 1).
- The narrow Work window had equal client and scroll widths of 280px.

## Audio

The unchanged audio engine previously passed all 11 offline audio checks in this implementation session using the actual `DriftGraph` and `DriftScore` modules, rendering stereo at 24 kHz:

- Default output RMS: 0.01506; peak: 0.08144.
- No non-finite samples or clipping at default settings.
- Stereo mean channel difference: 0.01236.
- Continuous output across multiple chord transitions in a 60-second render.
- Maximum tested controls: peak 0.48518, below digital clipping.
- Volume zero: exact zero output.
- Same-seed reproducibility and changed output with a new seed.
- Warmth, Space, and Wander each change the resulting signal.

Lifecycle checks passed: start, live parameter changes, repeated reseeding, clean stop, repeated stop, and restart. Both test AudioContexts reached the closed state.

Publication uses the existing GitHub Pages workflow triggered by a push to main.

## Final copy review

The two location captions were removed at the user's request. The name and “Software & small experiments” tagline remain. The production build and whitespace checks passed, and the local production preview confirmed the captions were absent with no horizontal overflow.

## MES Lite addition

- TypeScript/Vite build and whitespace checks passed.
- Work shows MES Lite first, Rainpane second, Alicante Archive third, and Prime Bloom fourth; navigation shows 04.
- MES Lite’s real repository screenshot loads and its setup/source links point to the public repository.
- Rainpane retains its two video selections and release link in position 02; Focus clarity loaded with readyState 4.
- Alicante Archive and Prime Bloom retain their matching project links.
- The new window was checked at 1366 × 900 and 390 × 844; the phone viewport had no horizontal overflow (dialog client/scroll width both 335px).
- No browser console errors were observed.

## MES Lite browser demo update

- Confirmed the current repository README links to `https://tsieck.github.io/MES-Lite/`.
- Opened that public destination and verified the interactive operations workspace loads without a sign-in, showing its browser-local demo explanation.
- Changed the primary portfolio action to “Try it in your browser,” updated the description and status, and retained the source link.
- The production build and `git diff --check` passed. The local production preview showed the correct demo URL, updated copy, and loaded screenshot with no browser console errors.

## Rainpane 0.1.13 refresh

- Confirmed the current README and latest-release API identify v0.1.13 as the stable release, with macOS Apple Silicon and Windows x64 artifacts.
- Copied the official release video (1,152,962 bytes) and poster (21,344 bytes). The video is 1920 × 1080 H.264, 16 seconds, with no audio track.
- Updated the release status, headline, feature description, thumbnail, and latest-release download link; removed the outdated alpha wording. Rainpane remains project 02.
- Local browser playback reached 12.8 seconds with readyState 4. Switching to Focus clarity loaded its existing 42.7-second clip in the paused state.
- Checked the revised window at 1366 × 900 and 390 × 844; the mobile dialog client and scroll widths both measured 335px, with no document overflow.
- Production build, whitespace checks, and browser console checks passed.

## iPhone audio playback policy — 2026-09-05

- Investigated a report of silent audio on iPhone. WebKit documents that Web Audio's default ambient session respects Silent Mode and recommends `navigator.audioSession.type = "playback"` for music: https://bugs.webkit.org/show_bug.cgi?id=237322#c6.
- Drift now requests playback synchronously during the play action, before resuming its audio context, and restores the previous session type after stopping. Browsers without the optional API retain their existing startup path.
- Five browser checks using the production engine and a simulated Audio Session API passed: synchronous selection, restoration after repeated start/stop, preservation of a later session choice, unsupported-browser fallback, and cleanup after rejected startup. These test policy handling, not physical iPhone output.
- The existing real-time lifecycle checks passed, with both contexts closed. All 11 offline synthesis checks passed (default RMS 0.01506, peak 0.08144; maximum-controls peak 0.48518).
- TypeScript/Vite production build, `git diff --check`, and browser console checks passed.
- Physical iPhone testing remains outstanding. Silent Mode is the likely cause, not a confirmed diagnosis for the reported device.

## Stillroom replaces Prime Bloom — 2026-09-07

- Confirmed Ambient Soundscapes is published as Stillroom, inspected its current README and live interface, and verified the source repository is public.
- Replaced project 04 with Stillroom, including its description, status, live listening link, public source link, and a fresh 1265 × 712 screenshot of the live Velvet room / Rainy city interface. The remaining three projects retain their order.
- Updated the About reference to match the new selection. Existing `#prime` links open the current Work collection; `#stillroom` opens the new project directly.
- The production preview showed all four entries, the correct links, and a loaded screenshot. Desktop and 390 × 844 phone layouts were inspected. On mobile, document client/scroll widths were both 390px and dialog client/scroll widths were both 335px; both project actions remained reachable.
- TypeScript/Vite build, `git diff --check`, and browser console checks passed.

## Broader GitHub collection link — 2026-09-07

- Added a secondary “More on GitHub” link below the four featured projects. It opens the public `https://github.com/tsieck` profile in a new tab and uses the existing text-link styling.
- Confirmed the public profile loads without signing in. The production preview retained four entries and the correct link destination; keyboard focus reached the new link. Desktop appearance was inspected, and 390px layout measurements showed no document or dialog overflow.
- TypeScript/Vite build and `git diff --check` passed.
