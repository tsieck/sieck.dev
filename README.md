# sieck.dev

Travis Sieck’s personal site is an interactive landscape: change the time of day, make a little weather, listen to generated ambient music, or explore the projects in overlay windows.

## Development

```sh
npm install
npm run dev
```

Vite prints the local address. Build with `npm run build`; preview the production bundle with `npm run preview`.

## The experience

- Day and Night crossfade between matching mountain landscapes. Night includes stars, a lit cabin, and a small campfire. The selection is saved locally when browser storage is available.
- Clear, Rain, and Fog change the scene independently of its time of day.
- Pause freezes scene motion. The initial motion setting respects the browser’s reduced-motion preference.
- Just the view hides the interface while the music continues. Show controls or Escape restores the interface and keyboard focus.
- Work opens the project collection. MES Lite, Rainpane, Alicante Archive, and Stillroom each have their own overlay with original media and links. A quiet “More on GitHub” link below the collection opens the broader profile. About opens the personal introduction. Project URLs remain shareable through their hashes; older `#prime` links open the current Work collection.
- Escape closes a project window and restores focus to the page.

## Drift

The ambient generator uses native Web Audio synthesis: detuned pads, sparse pentatonic notes, stereo convolution reverb, and filtered delay. No audio service, account, API key, or prerecorded soundtrack is needed. Sound starts after pressing the play button and fades out on stop.

Open sound settings to adjust Warmth, Space, Wander, and Volume, or begin a new composition. Sliders support native keyboard input. The panel opens with focus on the first slider; Escape closes it and restores focus to its button. Clicking or focusing outside also closes it. The waveform displays the actual audio output.

The audio engine stays mounted through changes to the landscape, project windows, and interface visibility.

On browsers with the Audio Session API, Drift requests `playback` when you press play so iPhone Silent Mode does not mute the music. It restores the previous session type when stopped. Older iOS versions without this API may still need Silent Mode turned off.

## Verification

The development-only `/tests/audio.html` page contains offline signal and zero-volume lifecycle checks against the production sound engine. `design/VERIFICATION.md` records the actual checks performed. `design/DIRECTION.md` documents the design and generated image provenance.

The existing GitHub Pages workflow publishes when changes are pushed to `main`. Running a local build or preview does not publish the site.
