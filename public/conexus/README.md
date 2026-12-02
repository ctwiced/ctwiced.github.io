# Conexus Rive artwork

Drop exported `.riv` files into this folder. The page keeps its existing
placeholders wherever an export is missing, loading, or fails to load.

| File | Placement |
| --- | --- |
| `carousel-1.riv` through `carousel-9.riv` | Individual cards in the hero carousel |
| `workflow.riv` | Design culture and collaboration |
| `system.riv` | Design system |
| `research.riv` | Research and account organization |
| `product.riv` | Product experience |
| `future.riv` | Future exploration |

Restart the local Astro server after adding new files so it discovers them.
For GitHub Pages, commit the new files and rebuild through the existing workflow.
The `public` directory's name is not included in published URLs.

## Choosing an artboard or animation

Settings live in `src/data/conexusMedia.ts`. Each entry accepts:

```ts
{
  src: 'conexus/product.riv',
  label: 'A description of the actual artwork for screen readers.',
  artboard: 'Banking',
  animation: 'Intro',
  fit: 'contain',
  playback: 'once',
  reducedMotionTime: 1.5,
}
```

- Without names, the default artboard and its first timeline are used.
- For a state machine, set `stateMachine: 'State Machine 1'` and omit `animation`.
  State machine inputs and pointer interactions are not wired yet. These graphics
  are currently non-interactive, as before.
- `fit: 'contain'` shows the full artboard. `cover` fills its area and may crop.
- `playback: 'file'` respects the export's timeline behavior. Use `once` to freeze
  a timeline on its final frame, or `loop` to replay a one-shot timeline.
  State machines manage their own completion and looping.
- `reducedMotionTime` is a static timeline position in seconds, defaulting to zero.
  For a state machine, design its initial paused appearance to be meaningful.
- Card artboards should use the current 1:2 screen aspect ratio for a flush fit.
  Section exports fit the existing responsive stage; their artboard dimensions
  do not change the page layout.
- Point multiple entries to the same `src` to reuse a file across cards. Downloads
  and decoded files are shared; each canvas has its own playback instance.

Players load when visible, pause offscreen or in a hidden browser tab, honor
reduced motion, and clean up on navigation. No export is required to keep the
current page working. These placeholders are decorative; keep the essential
story in the page's HTML and update section labels when final artwork is added.

The renderer uses the portfolio's existing `@rive-app/canvas` dependency. An
export that needs a different rendering capability can be evaluated when supplied.
