# Mobile Bridge (VS Code extension)

Hosts a WebSocket server inside VS Code so a mobile app can drive the terminal,
filesystem tree, and git status remotely.

## Architecture

```
src/
├── extension.ts              activate/deactivate entry
├── application.ts            composition root (wires features)
├── common/                   cross-cutting layer
│   ├── constants/            app + channel constants
│   ├── types/                message + config contracts
│   ├── core/                 base classes (BaseDisposable → BaseService / BaseController)
│   ├── services/             LoggerService (singleton), ConfigService
│   ├── helpers/              message parsing
│   └── utils/                id generation
└── features/                 one folder per module
    ├── connection/           ws server, client session, message router
    ├── terminal/             node-pty sessions  (constants / types / session / service / controller)
    ├── filesystem/           tree, read, watch
    └── git/                  status + live change events
```

Each feature follows the same shape: a `service` (domain logic) and a
`controller` (transport — parses actions, calls the service, sends responses).
Every controller extends `BaseController`; every service extends `BaseService`.

## Message protocol

Inbound (app → extension):

```json
{ "id": "req-1", "channel": "terminal", "action": "create", "payload": { "cwd": "/repo" } }
```

Outbound (extension → app):

```json
{ "id": "req-1", "channel": "terminal", "event": "created", "payload": { "id": "term_..." } }
```

Channels: `terminal`, `filesystem`, `git`.

## Develop

```bash
npm install
```

Press `F5` (Run Extension) to launch the Extension Development Host. The server
starts on `ws://127.0.0.1:4599` (configurable via `mobileBridge.*` settings).

Smoke test the socket without the app:

```bash
npx wscat -c ws://127.0.0.1:4599
> {"id":"1","channel":"terminal","action":"create"}
> {"id":"2","channel":"terminal","action":"input","payload":{"sessionId":"<id>","data":"ls\r"}}
```
