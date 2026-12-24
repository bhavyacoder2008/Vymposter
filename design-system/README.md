# Vymposter visual guidelines

Vymposter should feel like a sunny rooftop arcade. The characters invite suspicion, the chunky yellow button tells you where to start, and the dark blue panels give you a quiet place to read.

![The Vymposter landing page with five characters looking sideways at each other over a brick rooftop](../frontend/src/design-system/reference/desktop.png)

| Design decision | Reference |
| --- | --- |
| Which font, size, weight and casing fit this text? | [Typography](typography.md) |
| Which colors go together? | [Colors and contrast](colors.md) |
| How should a button, icon, panel or character look? | [Visual style](visual-style.md) |
| How much space should I leave, and what changes on a phone? | [Layout and spacing](layout.md) |
| What moves, how fast, and when should it stop? | [Motion](motion.md) |

## Applying the style to future screens

These are starting points for screens beyond the current home page.

| Screen | Where attention should go | Suggested treatment |
| --- | --- | --- |
| Lobby | Room code and who has joined | Large spaced code on navy, compact portraits beside names, one yellow host action. |
| Answer | Prompt and writing space | Pixel heading, plain sans serif prompt, dark input and a single submit button. |
| Discussion | Messages and remaining time | A steady timer above a solid reading surface. Keep animated scenery outside the conversation. |
| Vote | The selected alias | Give each alias equal visual weight. Show a check mark and a blue fill on the selection. Reserve yellow for confirmation. |
| Reveal | Who the AI was and how the score changed | Lead with the identity, then show the score breakdown. Save the character flourish for this moment. |

The sheep robot is a home-screen mascot. During a round, give every alias the same framing and motion treatment so the artwork never gives away the AI.

See the [component guide](../frontend/src/design-system/README.md) for React usage and the [product requirements](../PRD.md) for game rules.
