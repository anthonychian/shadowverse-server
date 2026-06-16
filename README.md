# shadowverse-server

Multiplayer backend for [shadowverse-client](https://github.com/anthonychian/shadowverse-client).

## Modes

- **Lobby / manual sync** — open games board, peer-to-peer state exchange, decklog proxy (`/api/decklog/:code`).
- **Rules enforced (authoritative)** — server runs `sve-engine`, validates actions via `engine_action`, broadcasts `engine_state`.

## Setup

```bash
npm install
npm start
```

`postinstall` fetches `sve-engine` from the client repo (`packages/sve-engine`) and builds it.

If you have both repos cloned side by side (`../shadowverse-client`), install links that checkout automatically instead of cloning.

### Environment

| Variable | Default | Purpose |
|----------|---------|---------|
| `PORT` | `5000` | HTTP/Socket.IO port |
| `SVE_CLIENT_REPO` | `https://github.com/anthonychian/shadowverse-client.git` | Client repo for `sve-engine` |
| `SVE_CLIENT_BRANCH` | `automate_cards` | Branch to sparse-checkout `packages/sve-engine` from |

## Deploy (Render / similar)

Build command:

```bash
npm install
```

Start command:

```bash
npm start
```

Health check: `GET /health` → `{ "status": "ok", "mode": "hybrid", "version": "0.2.0" }`

## Socket events (authoritative)

| Event | Direction | Description |
|-------|-----------|-------------|
| `join_room` | client → server | `{ room, playerId, automated: true, deck }` for rules-enforced games |
| `joined` | server → client | Slot assignment and `serverMode: "authoritative"` |
| `engine_action` | client → server | Submit validated game action |
| `engine_state` | server → client | Per-player views after join/actions |
| `engine_error` | server → client | Rejected action |
| `request_engine_state` | client → server | Resync current engine state |

Legacy manual-mode events (`create_room`, `request_stored_state`, `send_full_state`, etc.) are unchanged.
