# Layout and spacing

[Visual guidelines](README.md) / Layout

## Spacing scale

Work in 4px increments for controls and panels. Use a small gap to connect a label to its field and a larger one to distinguish separate decisions.

| Space | Typical use | Tailwind example |
| ---: | --- | --- |
| 4px | Label to field | `mt-1` |
| 8px | Vertical padding in text fields and compact actions | `py-2` |
| 12px | Field side padding or space between choices | `px-3`, `gap-3` |
| 16px | Heading to close button, paragraphs in help | `gap-4`, `space-y-4` |
| 20px | Form groups and compact dialog padding | `space-y-5`, `p-5` |
| 24px | Dialog heading to body | `mb-6` |
| 28px | Dialog padding from 640px wide | `sm:p-7` |

Center a dialog at the smaller of 92% of the viewport width or 30rem. Cap its height at 90% of the dynamic viewport and scroll inside it. Give new touch controls at least 44 × 44px. Leave clearance for focus rings and the lower edge of raised buttons.

## Home composition

The home screen changes composition with orientation. These proportions describe the illustrated scene. A discussion or voting screen should allocate space according to its content.

| Region | Landscape | Portrait |
| --- | --- | --- |
| Sky and cast | Top 72% of viewport height | Top 64.4% of viewport height |
| Logo | Centered below 13% top padding. Width capped at 57% of container width or 95% of viewport height, whichever is smaller. | Centered below the utility row. Width capped at 92% of container width or 52% of viewport height. |
| Cast | Fox, robot, frog, cat and pigeon in a row. On wide desktops use the enlarged lineup. | Frog and pigeon behind fox and cat, with the sheep robot centered in front. |
| Utilities | Together at top right | Sound at top left, settings at top right |
| Actions | Yellow and blue side by side, help below | Yellow above blue, help below, all in the navy console |

![Portrait composition with the robot in front of the other four characters](../frontend/src/design-system/reference/portrait.png)

## Before shipping a screen

- Check a small phone at 320 × 568, a tall phone at 390 × 844, a tablet at 768 × 1024 and a desktop at 1280 × 720.
- Test rotation with a form open. Keep the current step, chosen rounds and typed room code.
- Check the longest supported animal name and room code. Allow text to wrap without covering the next control.
- On the home screen, keep all five controls visible and check that the raised antenna and reaction marks clear the tagline.

See the [landscape styles](../frontend/src/features/home/home.css), [portrait styles](../frontend/src/features/home/portrait.css) and [layout tests](../frontend/tests/home.spec.js).
