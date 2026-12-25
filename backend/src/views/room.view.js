export function roomView({ room, players, me, canStart }) {
  const view = {
    code: room.code,
    status: room.status,
    phase: room.phase,
    rounds: room.round_count,
    publicSeq: Number(room.public_seq),
  };

  // Keep the lobby roster, connection state and stable identifiers private during play.
  if (room.status !== 'lobby') return view;

  return {
    ...view,
    canStart,
    players: players.map((player) => ({
      displayName: player.display_name,
      isHost: player.id === room.host_id,
      isMe: player.id === me.id,
      connected: player.connected,
    })),
  };
}
