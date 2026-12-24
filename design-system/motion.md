# Motion

[Visual guidelines](README.md) / Motion

Use short stepped movements for the cast. Give each character its own rhythm and a resting pose. Keep the controls and text steady while the player reads.

## Interaction

| Event | Treatment |
| --- | --- |
| Main menu hover | Lift 3px over 100ms with ease-out and brighten the button. |
| Main menu press | Move 3px down from the resting position. Keep the hit area and surrounding layout stable. |
| Primary arrow | Hop 0.08em horizontally in three steps over a 1.7s loop. |
| Keyboard focus | Show a persistent outline immediately. Preserve it with animations disabled. |

## The landing page in motion

Durations are full loops including pauses. A wave or a question mark occupies only part of its loop.

| Layer | Timing and behavior |
| --- | --- |
| Blinks | Each character waits independently for 3–6s between blinks. Close the eyes for 115ms, or 165ms for frog and cat. The pigeon sometimes double blinks. |
| Fox | Stagger the rays by 110ms on a 3.3s loop. Twitch the ear and lift the brow every 5.4s. |
| Robot | Coordinate the wave, aerial tilt and bell swing over 5.2s. Flash the beacon every 2.6s. |
| Frog | Pop the question mark in, float it up, then let it disappear over 3.7s. Glance sideways every 6.8s. |
| Cat | Run the rays over 4.7s, swish the tail over 4.1s and pair the ear twitch with a squint over 7.3s. |
| Pigeon | Pair a small head bob with a glance over 4.6s. |
| Sky | Stagger star twinkles, soften the sun over 8s and drift clouds over 32s. Keep the skyline fixed. |

## Reduced motion and gameplay

Follow both the device's reduced-motion setting and the player's menu preference. Either can turn the loops off. Show open eyes, readable reaction marks and a complete resting scene. Leave the labels, keyboard focus and selection feedback visible.

For future timed rounds, keep the countdown readable without pulses. Leave answers in place while players compare them. Use the same motion rules for every alias until the reveal.

See the [cast animation definitions](../frontend/src/features/home/cast.css), [blink scheduling](../frontend/src/features/home/RooftopCast.jsx) and [control feedback](../frontend/src/design-system/controls.css).
