BEGIN;

-- ==========================================
-- 1. SESSIONS
-- ==========================================

CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    token_hash BYTEA NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,

    CHECK (expires_at > created_at)
);


-- ==========================================
-- 2. ROOMS
-- ==========================================

CREATE TABLE rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT NOT NULL UNIQUE,
    host_id UUID,
    round_count SMALLINT NOT NULL DEFAULT 5,
    status TEXT NOT NULL DEFAULT 'lobby',
    current_attempt_id UUID,
    phase TEXT,
    ends_at TIMESTAMPTZ,
    public_seq BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,

    CHECK (round_count IN (3, 5, 7)),

    CHECK (status IN (
        'lobby',
        'running',
        'finished',
        'abandoned'
    )),

    CHECK (phase IN (
        'prepare',
        'intro',
        'answer',
        'read',
        'discuss',
        'vote',
        'reveal',
        'reconnect'
    )),

    CHECK (public_seq >= 0),
    CHECK (expires_at > created_at)
);


-- ==========================================
-- 3. PARTICIPANTS
-- ==========================================

CREATE TABLE participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id UUID NOT NULL REFERENCES rooms(id)
        ON DELETE CASCADE,
    session_id UUID REFERENCES sessions(id),
    kind TEXT NOT NULL,
    display_name TEXT,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    disconnected_at TIMESTAMPTZ,

    UNIQUE (room_id, id),
    UNIQUE (room_id, session_id),

    CHECK (kind IN ('human', 'ai')),

    CHECK (
        (
            kind = 'human'
            AND session_id IS NOT NULL
            AND display_name IS NOT NULL
            AND CHAR_LENGTH(display_name) BETWEEN 1 AND 24
            AND display_name = BTRIM(display_name)
            AND display_name ~ '[^[:space:]]'
        )
        OR
        (
            kind = 'ai'
            AND session_id IS NULL
            AND display_name IS NULL
            AND disconnected_at IS NULL
        )
    )
);

-- Unique human names within each room
CREATE UNIQUE INDEX unique_room_display_name
ON participants (room_id, LOWER(display_name))
WHERE kind = 'human';

-- Maximum one AI per room
CREATE UNIQUE INDEX unique_ai_per_room
ON participants (room_id)
WHERE kind = 'ai';


-- ==========================================
-- 4. PROMPTS
-- ==========================================

CREATE TABLE prompts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mode TEXT NOT NULL,
    text TEXT NOT NULL UNIQUE,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,

    CHECK (mode IN (
        'confession',
        'situation',
        'chaos'
    )),

    CHECK (text ~ '[^[:space:]]')
);


-- ==========================================
-- 5. ROUND ATTEMPTS
-- ==========================================

CREATE TABLE round_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id UUID NOT NULL REFERENCES rooms(id)
        ON DELETE CASCADE,
    round_no SMALLINT NOT NULL,
    attempt_no SMALLINT NOT NULL DEFAULT 1,
    prompt_id UUID NOT NULL REFERENCES prompts(id),
    status TEXT NOT NULL DEFAULT 'active',
    outcome TEXT,
    void_reason TEXT,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    settled_at TIMESTAMPTZ,

    UNIQUE (room_id, id),
    UNIQUE (room_id, round_no, attempt_no),
    UNIQUE (room_id, prompt_id),

    CHECK (round_no BETWEEN 1 AND 7),
    CHECK (attempt_no >= 1),

    CHECK (status IN (
        'active',
        'settled',
        'void'
    )),

    CHECK (outcome IN (
        'ai_caught',
        'human_accused',
        'tie'
    )),

    CHECK (
        (
            status = 'active'
            AND outcome IS NULL
            AND void_reason IS NULL
            AND settled_at IS NULL
        )
        OR
        (
            status = 'settled'
            AND outcome IS NOT NULL
            AND void_reason IS NULL
            AND settled_at IS NOT NULL
        )
        OR
        (
            status = 'void'
            AND outcome IS NULL
            AND void_reason IS NOT NULL
            AND settled_at IS NULL
        )
    )
);

-- Only one active attempt per room
CREATE UNIQUE INDEX unique_active_attempt
ON round_attempts (room_id)
WHERE status = 'active';

-- Only one settled attempt per round
CREATE UNIQUE INDEX unique_settled_round
ON round_attempts (room_id, round_no)
WHERE status = 'settled';


-- ==========================================
-- ROOMS FOREIGN KEYS
-- Added after creating the referenced tables
-- ==========================================

ALTER TABLE rooms
ADD CONSTRAINT fk_room_host
FOREIGN KEY (id, host_id)
REFERENCES participants (room_id, id);

ALTER TABLE rooms
ADD CONSTRAINT fk_room_current_attempt
FOREIGN KEY (id, current_attempt_id)
REFERENCES round_attempts (room_id, id);


-- ==========================================
-- 6. ROUND ALIASES
-- ==========================================

CREATE TABLE round_aliases (
    attempt_id UUID NOT NULL,
    alias_id UUID NOT NULL DEFAULT gen_random_uuid(),
    room_id UUID NOT NULL REFERENCES rooms(id)
        ON DELETE CASCADE,
    participant_id UUID NOT NULL,
    name TEXT NOT NULL,
    avatar TEXT NOT NULL,
    display_order SMALLINT NOT NULL,

    PRIMARY KEY (attempt_id, alias_id),

    UNIQUE (attempt_id, participant_id),
    UNIQUE (attempt_id, name),
    UNIQUE (attempt_id, avatar),
    UNIQUE (attempt_id, display_order),

    FOREIGN KEY (room_id, attempt_id)
        REFERENCES round_attempts (room_id, id)
        ON DELETE CASCADE,

    FOREIGN KEY (room_id, participant_id)
        REFERENCES participants (room_id, id)
        ON DELETE CASCADE,

    CHECK (display_order >= 0)
);


-- ==========================================
-- 7. ANSWERS
-- ==========================================

CREATE TABLE answers (
    attempt_id UUID NOT NULL,
    author_alias_id UUID NOT NULL,
    body TEXT NOT NULL,

    PRIMARY KEY (attempt_id, author_alias_id),

    FOREIGN KEY (attempt_id, author_alias_id)
        REFERENCES round_aliases (attempt_id, alias_id)
        ON DELETE CASCADE,

    CHECK (CHAR_LENGTH(body) BETWEEN 1 AND 150),
    CHECK (body ~ '[^[:space:]]')
);


-- ==========================================
-- 8. MESSAGES
-- ==========================================

CREATE TABLE messages (
    attempt_id UUID NOT NULL,
    seq BIGINT NOT NULL,
    author_alias_id UUID NOT NULL,
    command_id UUID NOT NULL,
    body TEXT NOT NULL,

    PRIMARY KEY (attempt_id, seq),

    UNIQUE (attempt_id, author_alias_id, command_id),

    FOREIGN KEY (attempt_id, author_alias_id)
        REFERENCES round_aliases (attempt_id, alias_id)
        ON DELETE CASCADE,

    CHECK (seq >= 0),
    CHECK (CHAR_LENGTH(body) BETWEEN 1 AND 200),
    CHECK (body ~ '[^[:space:]]')
);


-- ==========================================
-- 9. VOTES
-- ==========================================

CREATE TABLE votes (
    attempt_id UUID NOT NULL,
    voter_alias_id UUID NOT NULL,
    target_alias_id UUID NOT NULL,

    PRIMARY KEY (attempt_id, voter_alias_id),

    FOREIGN KEY (attempt_id, voter_alias_id)
        REFERENCES round_aliases (attempt_id, alias_id)
        ON DELETE CASCADE,

    FOREIGN KEY (attempt_id, target_alias_id)
        REFERENCES round_aliases (attempt_id, alias_id)
        ON DELETE CASCADE,

    CHECK (voter_alias_id <> target_alias_id)
);


-- ==========================================
-- 10. ROUND SCORES
-- ==========================================

CREATE TABLE round_scores (
    attempt_id UUID NOT NULL,
    participant_id UUID NOT NULL,
    answered BOOLEAN NOT NULL,
    correct BOOLEAN,
    votes_received SMALLINT NOT NULL DEFAULT 0,
    guess_points SMALLINT NOT NULL DEFAULT 0,
    bonus_points SMALLINT NOT NULL DEFAULT 0,
    escape_points SMALLINT NOT NULL DEFAULT 0,

    PRIMARY KEY (attempt_id, participant_id),

    FOREIGN KEY (attempt_id, participant_id)
        REFERENCES round_aliases (attempt_id, participant_id)
        ON DELETE CASCADE,

    CHECK (votes_received >= 0),
    CHECK (guess_points IN (0, 100)),
    CHECK (bonus_points IN (0, 25)),
    CHECK (escape_points IN (0, 100)),

    CHECK (
        guess_points = 0
        OR (answered AND correct IS TRUE)
    ),

    CHECK (
        bonus_points = 0
        OR (answered AND votes_received = 0)
    ),

    CHECK (
        (correct IS NULL
            AND guess_points = 0
            AND bonus_points = 0)
        OR
        (correct IS NOT NULL
            AND escape_points = 0)
    )
);


-- ==========================================
-- 11. AI ROUNDS
-- ==========================================

CREATE TABLE ai_rounds (
    attempt_id UUID PRIMARY KEY
        REFERENCES round_attempts(id)
        ON DELETE CASCADE,
    private_character JSONB,
    public_bio TEXT,
    public_strategy TEXT,
    model_version TEXT NOT NULL,
    policy_version TEXT NOT NULL
);


-- ==========================================
-- 12. PLAYTEST METRICS
-- ==========================================

CREATE TABLE playtest_metrics (
    day DATE NOT NULL,
    human_count SMALLINT NOT NULL,
    mode TEXT NOT NULL,
    language TEXT NOT NULL DEFAULT 'unknown',
    model_version TEXT NOT NULL,
    policy_version TEXT NOT NULL,

    valid_rounds BIGINT NOT NULL DEFAULT 0,
    void_rounds BIGINT NOT NULL DEFAULT 0,
    ai_caught BIGINT NOT NULL DEFAULT 0,
    human_accused BIGINT NOT NULL DEFAULT 0,
    ties BIGINT NOT NULL DEFAULT 0,
    human_votes BIGINT NOT NULL DEFAULT 0,
    correct_votes BIGINT NOT NULL DEFAULT 0,
    model_calls BIGINT NOT NULL DEFAULT 0,
    provider_errors BIGINT NOT NULL DEFAULT 0,
    rejected_actions BIGINT NOT NULL DEFAULT 0,
    latency_buckets JSONB NOT NULL DEFAULT '{}'::JSONB,
    cost_usd NUMERIC(14, 6) NOT NULL DEFAULT 0,

    PRIMARY KEY (
        day,
        human_count,
        mode,
        language,
        model_version,
        policy_version
    ),

    CHECK (human_count BETWEEN 3 AND 8),

    CHECK (mode IN (
        'confession',
        'situation',
        'chaos'
    )),

    CHECK (valid_rounds >= 0),
    CHECK (void_rounds >= 0),
    CHECK (ai_caught >= 0),
    CHECK (human_accused >= 0),
    CHECK (ties >= 0),
    CHECK (human_votes >= 0),
    CHECK (correct_votes >= 0),
    CHECK (model_calls >= 0),
    CHECK (provider_errors >= 0),
    CHECK (rejected_actions >= 0),
    CHECK (cost_usd >= 0)
);


-- ==========================================
-- ADDITIONAL INDEXES
-- ==========================================

CREATE INDEX idx_sessions_expires_at
ON sessions (expires_at);

CREATE INDEX idx_rooms_expires_at
ON rooms (expires_at);

CREATE INDEX idx_rooms_active_deadlines
ON rooms (ends_at)
WHERE status = 'running' AND ends_at IS NOT NULL;

CREATE INDEX idx_participants_session_id
ON participants (session_id);

CREATE INDEX idx_round_aliases_participant
ON round_aliases (room_id, participant_id);

CREATE INDEX idx_votes_target
ON votes (attempt_id, target_alias_id);

CREATE INDEX idx_round_scores_participant
ON round_scores (participant_id);

CREATE INDEX idx_prompts_enabled_mode
ON prompts (mode)
WHERE enabled = TRUE;


COMMIT;