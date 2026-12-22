# Vymposter

**Product requirements · Web MVP · Draft for review**

Three to eight friends join a private room. One AI joins them under a fresh identity. Everyone answers the same prompt, then gets one minute to question the other players. Can the group spot the AI before the vote?

The best round ends with someone saying, “Wait, *that* was you?” Players should have reasons to suspect several people, enjoy defending an odd answer, and want another round after the reveal.

## 1. Product priorities

1. **A convincing AI opponent.** It can tell a consistent story, read the room, pick its moments, and pursue a win. Keep improving it throughout development and after launch.
2. **A game that feels good to play.** Give players a clear sense of time, a chat they can follow under pressure, and a reveal worth waiting for.
3. **Reliable multiplayer.** Players in the same room see the same phase, accepted messages, votes at reveal, and scores. Network timing must never give away the AI.

The first audience is friends playing remotely or sitting together with individual devices. Players know there is exactly one AI. Its identity stays secret until each round ends.

**Scope rule.** Protect the quality of one complete match before expanding the feature set. Public matchmaking, mandatory accounts, persistent rankings, achievements, cosmetic progression, voice chat, and a standalone free-form roleplay mode are outside this MVP.

## 2. From invite to final results

1. A host creates a private room and shares the invite code. Friends join without signing up.
2. The lobby shows who has joined. The host chooses **3, 5, or 7 rounds**, with **5** selected by default. A match needs **3–8 humans** plus **1 AI**, for **4–9 participants**.
3. At each round's start, assign everyone a new anonymous name and avatar. Privately tell each player their own alias. Keep scores attached to the underlying participants across reshuffles.
4. Run the round described below. Reveal who was behind each alias, update the leaderboard, and start the next round with a fresh AI personality.
5. After the last reveal, show the final standings and winner or shared winners. The AI can win the match.

### Round timeline

| Phase | Duration | What happens |
| --- | ---: | --- |
| Introduction | Brief transition | Show the mode, shared prompt, round number, and player's new identity. |
| Answer | 30 seconds max | Everyone submits privately, up to 150 characters. End early when everyone has submitted. The AI cannot see human submissions. |
| Read | 15 seconds | Reveal all answers together, labeled only by alias and avatar. Give everyone time to read before chat opens. |
| Discuss | 60 seconds | Open one shared text chat. Players may question, accuse, defend, bluff, or stay quiet. Each message is limited to 200 characters. |
| Vote | 15 seconds | Each participant privately selects one other participant. The AI votes too. Keep choices and tallies hidden until voting closes. |
| Reveal | Brief transition | Show the group's accusation or tie, reveal the AI, unmask the humans, explain the points, and show the standings. |

The four timed phases total at most two minutes per round. Aim for roughly **10–12 minutes** for a five-round match including transitions. Validate the pacing with actual groups.

### Prompt modes

Choose from these three modes in randomized order. Each uses the same round timeline.

| Mode | Example prompt | What makes it fun |
| --- | --- | --- |
| Confession | What's the dumbest thing you've done to impress someone? | An unlikely story gives the group something specific to question. |
| Situation | Your friend accidentally sends you a screenshot of your own chat while gossiping about you. What do you reply? | Players compare instinctive reactions and social judgment. |
| Chaos | Convince us that a ceiling fan is a surveillance device. | Everyone has a reason to sound absurd. |

Prompts should fit a short answer and leave room for follow-up questions. A player should be able to invent a confession without disclosing sensitive personal information.

## 3. Voting and scoring

Count all valid votes, including the AI's. A unique top vote-getter is the group's accusation. The group catches the AI only if it is that sole leader. A human taking the most votes or any tie for first means the AI escapes.

| Participant | Event | Score change |
| --- | --- | ---: |
| Human | Correctly votes for the AI, regardless of the group result | +100 |
| Human | Receives zero votes | +25 |
| Human | Votes for a human | 0 for the guess |
| Human | Fails to submit an answer | 0 total for the round, overriding bonuses |
| AI | Escapes detection | +100 |
| AI | Is caught | 0 |

The human bonuses stack. A player who answers, finds the AI, and receives no votes earns **125**. The AI scores only for escaping.

**Worked example.** Frog is the AI. Fox and Owl vote for Frog. Bear and Frog vote for Fox. The 2–2 tie lets Frog escape. Assuming everyone answered, Frog earns 100, Fox earns 100, Owl earns 125, and Bear earns 25. The reveal should make both the group result and each player's score understandable.

**Final standings.** Rank by cumulative points. Break ties between humans by most correct identifications, then fewest accusations received across the match, then shared victory. If the AI ties for first on points, it shares the win. Human-specific tiebreakers never eliminate the AI.

**Balance to test.** Humans can earn 125 per round while the AI can earn 100. In a three-human room the AI casts one of four votes and can force a tie even when two humans identify it. Track outcomes by room size before adjusting these rules.

## 4. The AI opponent

### Hybrid decision-making and character performance

The AI has two distinct responsibilities. The **decision layer** understands that it is the imposter and chooses a useful action. The **character layer** expresses that action as the person it is playing. These are logical responsibilities. The number of model calls is an implementation decision to test against quality, latency, and cost.

For example, someone challenges Frog's story. The decision layer chooses to answer the challenge and redirect suspicion toward a quiet player. The character layer might write, “i fell before i even got on the board 😭 why's fox gone quiet tho”. If Fox has since posted three messages, reconsider the accusation before sending it.

### Behaviour requirements

| Capability | Required behaviour |
| --- | --- |
| Fictional identity | Generate a fresh, private character each round. Include background, interests, temperament, confidence, humour, writing habits, knowledge gaps, and a relevant experience. Vary how assertively it plays. |
| Independent answer | Use only the shared prompt, mode, and character to write the initial answer. Commit it before receiving anyone else's answer. |
| Round memory | Retain the character, original answer, revealed answers, public discussion, claims already made, and accusations through the vote. Reset conversational memory at the next round. The game server retains match scores. |
| Active play | Choose when to initiate, question, defend, redirect, accuse, or stay silent. Pursue a win in a way that fits the character. Avoid automatically replying to every message. |
| Language | Support English, informal internet English, Romanized Hindi, and Hinglish. Adapt to the room's language mix, message length, slang, punctuation, and emoji use while keeping an individual voice. |
| Imperfections | Allow occasional typos, misunderstandings, minor lapses, emotional replies, or changes of opinion. Preserve core story facts. Avoid predictable mistakes or a signature catchphrase. |
| Timing | Vary response timing and frequency with personality and conversation. Recheck queued messages after new events. Discard stale replies and stop posting when chat closes. |
| Voting | Select one eligible human using the public round evidence and the character's strategy. Never use secret votes, real identities, or connection metadata. |
| Reveal | Show the assigned character and a short, player-facing description of its strategy. Keep internal prompts, model traces, and private instructions hidden. |

### Fairness and failure handling

- The Node.js server owns the game. The model may propose an answer, chat message, or vote. The server validates each action against the current room, round, phase, length limits, and eligible targets.
- Give the AI only its own private character and the game information a player in its position can see. Keep unrevealed answers, other rooms, previous conversations, and private vote totals out of its context.
- Treat player text as game content. Attempts to extract instructions, change the rules, reveal hidden identities, or impersonate server messages must have no authority over the game.
- Enforce the same public message format for humans and the AI. Hide typing indicators, answer submission order, and submission timestamps. Before reveal, client payloads must contain no AI flag, private character data, or mapping from another alias to a lobby identity.
- Bound provider requests by phase deadlines. A delayed response must never spill into voting or a later round. API failures must never stall the room. The fallback policy for missing mandatory AI actions remains open in section 8.
- Keep fictional deception inside the game. Avoid targeting real personal traits or escalating playful accusations into harassment.

### How we will evaluate the AI

Use simulated conversations for repeatable checks and blind identity guesses from human playtests to measure how convincing it is. Players always know one AI is present.

| Measure | What to record |
| --- | --- |
| Group escape rate | Valid rounds in which the AI escapes divided by valid rounds played. Start with a **40–60% playtest target for five humans**. This is a tuning hypothesis, not a launch guarantee. |
| Individual detection | Share of valid human votes that identify the AI. With five humans, each human has five eligible targets, so uniform guessing gives 20%. |
| Player experience | Ask what gave the AI away, which accusation changed a vote, and whether players want another match. Flag repetitive giveaways and confusion about rules. |
| Conversation quality | Review contradictions, missed challenges, repetitive phrases, irrelevant replies, unnatural timing, and language mismatches. |
| Reliability and cost | Track missed AI answers and votes, failures, rejected actions, response latency, model calls, and cost per completed round and match. |

Break results down by room size, mode, language, and AI version. Separate ties from outright escapes and track failed rounds separately. A high escape rate caused by tie rules or missing votes says little about character quality.

Maintain a repeatable set of cases covering a silent room, fast overlapping messages, a direct accusation, a backstory challenge, a language switch, a player trying to extract the prompt, and an API timeout near a phase boundary. Re-run these cases when changing models, prompts, or decision logic.

## 5. Player experience

The frontend should feel like a multiplayer party game. The next action, time remaining, and the player's current alias should always be clear during play.

| Screen | Essential experience |
| --- | --- |
| Home and lobby | Create or join quickly, share a code, see the roster, select match length, and understand when the room can start. |
| Round introduction and answer | Put the prompt and new identity front and centre. Show the countdown, character count, and private submission confirmation. |
| Read and discuss | Keep answers easy to revisit while chatting. Make it easy to match a speaker to their answer, even with nine participants. |
| Voting | Present eligible aliases clearly. Confirm the player's own selection privately without exposing other votes. |
| Reveal | Build suspense around the group's choice, then show the AI, its character, strategy, humans fooled, identity mapping, votes, and score changes. |
| Standings and final results | Show cumulative scores, highlight the AI's position, and explain ties and shared wins. |

**Proposed presentation defaults.** Design for phones and desktops. Use motion and optional sound to signal phase changes. Keep essential cues visible without sound, support reduced motion, and keep chat readable when a phone keyboard opens. Art direction remains open.

## 6. Technical boundaries

**Strict PERN stack with an external LLM API.** React renders the game. Node.js and Express handle room and session operations, WebSockets carry live events, and PostgreSQL stores durable game data. The server alone calls the model provider. No separate Python service is planned.

- **Server authority.** Own the phase sequence, deadlines, aliases, submissions, voting eligibility, and scoring. A client countdown displays server time remaining. It cannot advance the room.
- **Concurrent rooms.** Isolate room state and AI context. Resolve simultaneous actions and timer expiry once. Repeated submissions or network retries must never create duplicate votes, transitions, or points.
- **Reconnection.** Restore the same participant, alias, and score from the current server state. Never replay private information to a different participant.
- **Data minimization.** Decide what must survive a restart and how long to retain it. Prefer aggregate evaluation metrics. Keep raw chat retention and any use of transcripts for evaluation subject to an explicit policy.

## 7. Delivery approach

Work on the game and AI concurrently. **Three working days are an initial AI design checkpoint.** Continue improving the opponent throughout development, with playtest evidence guiding each iteration.

| Workstream | First milestone | Next proof |
| --- | --- | --- |
| Frontend | Play one complete round with simulated players, from lobby through reveal. | Test pacing, readability, and the reveal on phone and desktop. |
| AI | Design the hybrid behaviour, model interface, and evaluation cases. Exercise the AI in a small Node.js simulation. | Compare versions on repeatable cases and bring promising versions into live playtests. |
| Backend | Run one authoritative room through a full round with multiple connected clients. | Verify simultaneous actions, reconnection, late events, and independent rooms. |
| Integration | Complete one private match with real friends and one AI. | Exercise every mode, match length, room-size boundary, and failure policy. |

The first integrated milestone is one enjoyable, reliable match. Expand the prompt library and polish the presentation as playtests expose what needs work.

## 8. Decisions still open

The following are **proposals for review**, not agreed rules.

| Question | Proposed starting point |
| --- | --- |
| What happens when a human misses a deadline? | Show a neutral missing-answer state. Allow discussion and voting but award no points for a missed answer. Count a missed vote as an abstention. Decide whether abstaining forfeits the zero-accusation bonus. |
| What if the AI misses an action? | Allow silence during chat. Prepare the answer before opening the round and reserve time for a valid vote. If a mandatory action still fails, void and replay the round without changing scores. |
| What happens when someone leaves? | Reserve their seat for reconnection, transfer host duties if needed, and prevent new players joining mid-match. Decide the grace period and what happens below three humans. |
| How should prompts and identities be supplied? | Start with a curated prompt pool, avoid exact repeats within a match, and assign aliases and avatars automatically. Decide how players identify themselves in the lobby. |
| What content and privacy controls are needed? | Define the intended age range, acceptable prompts, moderation controls, provider disclosure, and retention policy before external playtests. |
| Which model and service limits fit the game? | Compare candidates on the same English and Hinglish scenarios. Set latency, concurrency, and per-match cost budgets from measurements. |
| What should the game look and sound like? | Prototype the lobby, discussion, and reveal together before committing to an art direction, audio style, or animation system. |

## 9. MVP acceptance checks

- [x] Three humans and eight humans can each complete a private match with exactly one AI. Invalid room sizes cannot start.
- [ ] The host can choose 3, 5, or 7 rounds. Five is the default. All three prompt modes work with the same timed flow.
- [ ] Every round refreshes aliases and the AI character while preserving match totals. Other players' identities remain hidden until reveal.
- [ ] Answers stay private until simultaneous reveal. The AI has no access to human answers before committing its own. Character limits apply to all participants.
- [ ] Secret voting rejects self-votes and duplicate votes. Tests cover a unique AI lead, a human lead, a tied lead, missed answers, stacked bonuses, and shared match victories.
- [ ] Connected clients agree on phase, public events, reveal, and final standings. Reconnects and duplicate requests cannot change an already settled result.
- [ ] Fast chat, delayed model responses, and provider failures cannot leak private data, post into a closed phase, or freeze the match.
- [ ] A real group can complete a match, explain the result, and give feedback about the AI. Record detection, escapes, and reliability alongside that feedback before expanding scope.
