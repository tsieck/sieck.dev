# An interactive space

The landscape is the website’s background, with most of the screen left open. The interface lives at its edges: Travis’s name and navigation above, weather and a compact ambient player below. Projects open as readable overlay windows. The earlier field-station framing, physical window, cabinet, instrument housing, and decorative props have been removed.

## Visual reference and implementation

`experience-reference.png` was generated before implementing this direction. It establishes a full-bleed Colorado valley, quiet off-white system typography, ample open landscape, and translucent charcoal controls. The reference has no central headline or marketing section. The implementation uses this composition with independently accessible HTML controls; none of the interface is flattened into an image.

The bottom layout adapts to preserve the scene. Wide screens place the weather strip and audio player along the bottom, leaving open space on the left for the cabin and campfire. Smaller laptops group controls toward the right. Phones use two compact control rows, with sound settings available on demand. The full scene is available through Just the view.

Project windows use opaque, softly rounded light or dark surfaces so project descriptions, links, and videos remain readable independently of the scenery. These keep the popup interaction the user liked without the filing-cabinet metaphor.

## Environment

Two matching landscape assets crossfade for Day and Night. Both share an image-coordinate plane with the night light overlay, keeping the subtle fire glow aligned at every size. CSS layers create falling rain or drifting valley fog. Clear removes those overlays. The landscape is imagined, not a live camera or weather report.

Scene motion is independently pausable and starts paused when reduced motion is requested. Essential interface behavior, including project windows, remains available. Day/night preference is saved locally if storage is available.

## Sound

Drift retains the original native Web Audio engine: layered detuned pads, pentatonic tones, filtered sound, stereo reverb, and feedback delay. Warmth controls tone, Space controls reverberation, and Wander changes note density and register. The compact player offers play/stop and expandable settings with a new-composition action and volume. Its waveform reads the actual output.

The engine stays mounted through scene changes, project overlays, and hiding the interface. Sound only starts after a user gesture.

## Image provenance

All scene images and design references were made with the built-in image generation tool.

- Current UI reference: `design/experience-reference.png`; exact prompt: `design/experience-prompt.md`.
- Day landscape: `public/media/landscape-day.jpg`, JPEG encoding of the generated landscape.
- Matching night landscape: `public/media/landscape-night.jpg`; edit prompt: `design/night-scene-prompt.md`.
- Original landscape prompt: `design/image-prompts.json`.
- The earlier `design/field-station-reference.png` is retained as source provenance, not the implemented direction.

## Project content

Work leads with MES Lite, followed by Rainpane, Alicante Archive, and Stillroom. Entries declare their own stable IDs, summaries, headlines, media, and links; their displayed numbers and the navigation count follow the collection order. Rainpane’s video selection is associated with its ID.

MES Lite’s description and status are based on its [public README](https://github.com/tsieck/MES-Lite/blob/main/README.md). Its screenshot is the repository’s `docs/images/overview.jpg`, copied to `public/media/mes-lite-overview.jpg`. The window leads with the interactive browser demo and keeps the source link available. It describes a manufacturing workspace that visitors can explore without an account or installation, while acknowledging the local app option. Fictional demo data is identified in the screenshot caption.

Rainpane’s entry reflects [stable release 0.1.13](https://github.com/tsieck/rainpane/releases/tag/v0.1.13). Its first video and Work thumbnail use the official `Rainpane-0.1.13-wet-glass.mp4` and `.jpg` release assets, copied unchanged into `public/media/`. The focus demo remains the second selection, as still linked by Rainpane’s current README. Downloads point to the stable `releases/latest` route.

Stillroom replaces Prime Bloom as the deeper audio project. Its copy follows the [public repository](https://github.com/tsieck/ambient-soundscapes), and its primary action opens the [live browser instrument](https://tsieck.github.io/ambient-soundscapes/). `public/media/stillroom-project.jpg` is a screenshot of the live Velvet room preset and Rainy city scene, captured on 2026-09-07 and encoded as JPEG. The project uses `#stillroom`; older `#prime` links open Work. Prime Bloom's existing image stays available at its original URL.
