# sieck.dev · Night Shift

Travis Sieck’s portfolio opens on a retro computer drawn in moving type. The Desktop windows show Work, individual projects and a short About card.

## Development

```sh
npm install
npm run dev
```

Vite prints the local address. Build with `npm run build`; preview the production bundle with `npm run preview`.

## The experience

- Choose Day or Night, pause or replay the computer, or select Just the view. Escape restores the controls.
- Open Work for MES Lite, Rainpane and Stillroom. Use About for contact links. Older `#prime` and `#alicante` links open Work.
- Escape closes a window and returns focus. The reduced-motion preference starts on the finished computer.

## Drift

The ambient generator uses native Web Audio synthesis: detuned pads, sparse pentatonic notes, stereo convolution reverb, and filtered delay. No audio service, account, API key, or prerecorded soundtrack is needed. Sound starts after pressing the play button and fades out on stop.

Open sound settings to adjust Warmth, Space, Wander, and Volume, or begin a new composition. Sliders support native keyboard input. The panel opens with focus on the first slider; Escape closes it and restores focus to its button. Clicking or focusing outside also closes it. The waveform displays the actual audio output.

The audio engine stays mounted through changes to the scene, project windows, and interface visibility.

On browsers with the Audio Session API, Drift requests `playback` when you press play so iPhone Silent Mode does not mute the music. It restores the previous session type when stopped. Older iOS versions without this API may still need Silent Mode turned off.

## Verification

The development-only `/tests/audio.html` page contains offline signal and zero-volume lifecycle checks against the production sound engine. `design/VERIFICATION.md` records earlier checks. `design/DIRECTION.md` documents the previous landscape design.

The existing GitHub Pages workflow publishes when changes are pushed to `main`. Running a local build or preview does not publish the site.
