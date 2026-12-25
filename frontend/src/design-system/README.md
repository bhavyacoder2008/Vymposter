# Vymposter React components

Start with the [visual guidelines](../../../design-system/README.md) for typography, colors, illustration style, layout and motion. This folder contains the reusable React controls and the [Tailwind theme](theme.css) that implement those decisions.

## Build a screen

[The app stylesheet](../index.css) loads the Tailwind theme and shared control styles once. Import the components from a feature folder and keep navigation, game state, validation rules and sound in the feature.

```jsx
import { ActionButton, ChoiceGroup, Dialog, TextField } from '../../design-system'

export default function RoomSetup({ onClose, onSubmit }) {
  return (
    <Dialog title="Create Room" variant="console" onClose={onClose}>
      <form className="console-form" onSubmit={onSubmit}>
        <TextField label="Display name" name="displayName" required maxLength={24} />
        <ChoiceGroup label="Rounds" name="rounds" options={[3, 5, 7]} defaultValue={5} />
        <ActionButton type="submit" className="mt-6">Create Room</ActionButton>
      </form>
    </Dialog>
  )
}
```

| Component | When to use it |
| --- | --- |
| [MenuButton](MenuButton.jsx) | Use `primary` for the yellow action with the play arrow. Omit it for the blue alternative. Use short labels and size the pair in the screen layout. |
| [IconButton](IconButton.jsx) | Supply an accessible `label` such as “Mute sound” and a [SoundIcon or SettingsIcon](icons.jsx) child. Update the label when the action changes. |
| [Dialog](Dialog.jsx) | Mount while open. Unmount in `onClose` for Escape, the close button and clicks outside. The native dialog manages focus. |
| [TextField](TextField.jsx) | Pass a visible `label` and native input props, including `name`, `required` and `pattern` when needed. |
| [ChoiceGroup](ChoiceGroup.jsx) | Use a small set of short, mutually exclusive options. Match the type of `defaultValue` to the options. Arrow keys change selection. |
| [ActionButton](ActionButton.jsx) | Use the compact, full-width yellow button inside a panel. Buttons default to `type="button"`. Set `type="submit"` for forms. |

Run `npm test` from the frontend directory after changing the system. Check both orientations, keyboard focus, reduced motion and an open form during rotation.
