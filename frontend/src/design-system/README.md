# Vymposter design system

The home screen sets the visual style for Vymposter. Keep the sky bright, use navy to define shapes, and give the main action the strongest yellow. Use the pixel font for quick decisions and a plain sans serif for anything players need to read or type at length.

![Desktop home screen with the five characters across the roof and two side-by-side actions](reference/desktop.png)

| Portrait home | Room form |
| --- | --- |
| ![Stacked characters above the navy arcade console](reference/portrait.png) | ![Create Room dialog with the selected round count and primary action](reference/form.png) |

These are captures of the running app at 1280 × 720 and 390 × 844 with reduced motion enabled. The [home screen](../features/home/Home.jsx) uses the same components exported by [index.js](index.js).

## Build a screen

[The app stylesheet](../index.css) loads the Tailwind theme and shared control styles once. Import the components from a feature folder and keep navigation, game state, validation rules and sound in the feature.

```jsx
import { ActionButton, ChoiceGroup, Dialog, TextField } from '../../design-system'

export default function RoomSetup({ onClose, onSubmit }) {
  return (
    <Dialog title="Create Room" onClose={onClose}>
      <form className="space-y-5" onSubmit={onSubmit}>
        <TextField label="Display name" name="name" required maxLength={24} />
        <ChoiceGroup label="Rounds" name="rounds" options={[3, 5, 7]} defaultValue={5} />
        <ActionButton type="submit">Preview Room</ActionButton>
      </form>
    </Dialog>
  )
}
```

| Component | When to use it |
| --- | --- |
| [MenuButton](MenuButton.jsx) | Use `primary` for the yellow action with the play arrow. Omit it for the blue alternative. Use short labels and size the pair in the screen layout. |
| [IconButton](IconButton.jsx) | Supply a visible-purpose `label` such as “Mute sound” and a [SoundIcon or SettingsIcon](icons.jsx) child. Update the label when the action changes. |
| [Dialog](Dialog.jsx) | Mount while open. Unmount in `onClose` for Escape, the close button and clicks outside. The native dialog manages focus. |
| [TextField](TextField.jsx) | Pass a visible `label` and native input props, including `name`, `required` and `pattern` when needed. |
| [ChoiceGroup](ChoiceGroup.jsx) | Use a small set of short, mutually exclusive options. Match the type of `defaultValue` to the options. Arrow keys change selection. |
| [ActionButton](ActionButton.jsx) | Use the compact, full-width yellow button inside a panel. Buttons default to `type="button"`. Set `type="submit"` for forms. |

## Color and depth

Edit [theme.css](theme.css) to change shared values. Use the Tailwind utilities or reference the matching CSS variable, such as `var(--color-ink)`.

| Role | Value | Examples |
| --- | --- | --- |
| Ink | `#00183E` | `text-ink` on yellow and sky, `bg-ink` for inputs and icon buttons |
| Cream | `#FFF4E6` | `text-cream` on dark surfaces |
| Sun | `#FFE65A` landscape, `#FFDF23` portrait | `bg-sun` for the main action, `text-sun` for panel titles |
| Ocean | `#065DB4` | `bg-ocean` for the alternate action and selected choices |
| Panel | `#073567` | `bg-panel` with a `border-sky-300` rim |
| Depth | `#001335` | `shadow-panel` for the hard outer edge and `backdrop:bg-depth/80` behind dialogs |
| Focus | `#FFEB8F` | 3px keyboard outline with 4px of clearance |
| Brick | `#CE4625` | `bg-brick` behind rooftop surfaces |
| Daylight | Orientation-aware blue gradient | `bg-daylight` behind the skyline |

Keep shadows crisp. Use the stepped SVG bevel on menu buttons and `shadow-action` on compact actions. Preserve the dark outlines around small reaction marks against the pale sky.

## Typography and spacing

| Use | Treatment |
| --- | --- |
| Wordmark | Use the illustrated lettering from the home screen with an accessible text heading. |
| Titles and codes | Jersey 10, `font-arcade text-4xl sm:text-5xl leading-none`. Add `tracking-widest` for room codes. |
| Labels and actions | `text-2xl` for labels and `text-3xl` for compact buttons. The large menu labels scale with the viewport. |
| Instructions and input | `font-sans text-base leading-snug` for rules, `text-lg` for typed text and `text-sm` for helper copy. |

Use 4px between a label and its field, 12px between choices, 20px between form sections and 24px below a dialog heading. Dialogs have 20px padding, rising to 28px at the Tailwind `sm` breakpoint. Keep the modal within 92vw and 90dvh and let its body scroll.

## Layout and motion

- **Landscape** uses a single rooftop lineup, adjacent menu buttons and utilities together at the top right. The sky takes 72dvh.
- **Portrait** uses three tiers of characters, with the sheep robot in front. Split the utilities across the top corners and stack the actions on the navy console. The sky takes 64.4dvh. The layout switches with orientation.
- **Feedback** uses a 3px lift or press over 100ms. Set `data-motion` on the screen from the player's preference and the system's reduced-motion setting. The [control styles](controls.css) keep animation opt-in.
- **Scene animation** uses independent blinks, staggered marks, a questioning frog and a waving robot. Keep each reaction readable when motion is disabled. The [cast](../features/home/RooftopCast.jsx), [portrait layers](../features/home/PortraitCast.jsx) and [artwork](../assets/) stay separate from the controls.

Run `npm test` from the frontend directory after changing the system. Check both orientations, keyboard focus, reduced motion and an open form during rotation.
