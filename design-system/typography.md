# Typography

[Visual guidelines](README.md) / Typography

Use **Jersey 10 Regular** for words players can recognize at a glance. Use the **system sans serif** for text they need to read, compare or edit. A room code should look like a scoreboard. A player's answer should read like a message.

| Role | Typeface | Size / line height | Example |
| --- | --- | --- | --- |
| Dialog heading | Jersey 10, 400 | 36 / 36px, rising to 48 / 48px from 640px wide | Create Room |
| Room code | Jersey 10, 400 | 48 / 48px, 0.1em tracking | VYM123 |
| Compact action | Jersey 10, 400 | 30 / 36px | Preview Room |
| Field label or choice | Jersey 10, 400 | 24 / 32px | Room code |
| Editable text | System sans, regular | 18 / 28px | Invite code |
| Instructions | System sans, regular | 16 / 22px | How a round works |
| Helper text | System sans, regular | 14 / 20px | Local preview only. |

Sizes assume a 16px browser default. Keep type scalable. Use the native bold weight for a short phrase within instructions. Jersey 10 is loaded at one weight, so use size and color to show hierarchy.

## The home screen

- **VYMPOSTER** is illustrated lettering. Keep the original gradient, stepped silhouette, navy extrusion and two glints. Keep a real text heading for screen readers.
- **One AI. Spot the imposter.** uses Jersey 10 in ink, with 0.045em tracking. Its font size is 7.1% of the wordmark width.
- **Create Room** and **Join Room** use one line of Jersey 10 with 0.024em tracking. The shared button starts at 44px. The home screen scales it to the available space. Keep the full play arrow and a clear gap before the label.

## Writing and readability

Use title case for menus and sentence case for fields and instructions. Uppercase room codes, preserve the spelling of names, and let long answers wrap. For future chat and voting screens, use the sans serif for player-written text. It supports more writing systems than the Latin-only display font loaded by the app.

![Room form showing the yellow pixel heading, label scale and sans serif helper text](../frontend/src/design-system/reference/form.png)

The [font import](../frontend/src/main.jsx) provides Jersey 10. The [theme](../frontend/src/design-system/theme.css) defines the arcade family with a monospace fallback.
