# Colors and contrast

[Visual guidelines](README.md) / Colors

Use navy for structure, blue for surfaces and yellow for the action that advances the game. Keep warm orange and red in the wordmark, brickwork and character art.

![Vymposter color samples with labels and hex values](palette.svg)

| Name | Hex | Where it belongs |
| --- | --- | --- |
| Ink | `#00183E` | Silhouettes, controls, input backgrounds and dark text on yellow or sky |
| Depth | `#001335` | Hard panel shadows and the modal backdrop at 80% opacity |
| Panel | `#073567` | Dialog surface and proposed reading surface for chat |
| Ocean | `#065DB4` | Secondary actions, selected choices and utility hover |
| Sun | `#FFE65A` landscape, `#FFDF23` portrait | Primary button face, highlighted headings and room codes |
| Cream | `#FFF4E6` | Text on dark surfaces and the play arrow |
| Focus | `#FFEB8F` | Keyboard outline, 3px thick with a 4px gap |
| Brick | `#CE4625` | Base behind the rooftop texture |

## Pairings for text

The ratios below use solid sRGB colors. Recheck the pixels behind text when a gradient, texture or illustration is involved.

| Foreground on background | Contrast | Use |
| --- | ---: | --- |
| Ink on Sun | 13.9∶1 landscape, 13.2∶1 portrait | Main action |
| White on Ocean | 6.5∶1 | Secondary menu action |
| Cream on Panel | 11.3∶1 | Rules, labels and messages |
| Cream on Ink | 16.1∶1 | Input text |

Cream on plain Brick reaches only 4.3∶1. Put small copy on a navy surface. The home page's large “How to Play” label uses a dark stroke and shadow over the bricks.

## Daylight backgrounds

Both gradients run from top to bottom. Use the shared daylight gradient so a rotated device picks up the correct sky and yellow automatically.

| Orientation | Stops |
| --- | --- |
| Landscape | `#2388D9` at 0%, `#339BE3` at 30%, `#57BFEF` at 52%, `#90E6FA` at 76%, `#B3F2FC` at 100% |
| Portrait | `#008EED` at 0%, `#10AAFA` at 23%, `#5FD8FF` at 48%, `#A3EDFF` at 100% |

For new screens, pair selected, unavailable and error colors with a visible mark or a short explanation. The [theme](../frontend/src/design-system/theme.css) contains the shared values. Update these samples when the theme changes.
