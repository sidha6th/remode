import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import * as vscode from 'vscode';
import { PresenceService } from '../../src/features/presence/presence.service';
import { PRESENCE } from '../../src/features/presence/constants/presence.constants';

let dir: string;

function service(): PresenceService {
  return new PresenceService(vscode.Uri.file(dir) as unknown as vscode.Uri);
}

function windowsDir(): string {
  return path.join(dir, PRESENCE.DIR);
}

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'presence-'));
});

afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});

describe('PresenceService', () => {
  it('registers this window and lists it with a live pid', () => {
    const s = service();
    s.register();
    const list = s.list();
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ pid: process.pid });
    s.dispose();
  });

  it('removes the window file on deregister', () => {
    const s = service();
    s.register();
    s.deregister();
    expect(s.list()).toHaveLength(0);
  });

  it('aggregates every window that shares the storage directory', () => {
    const a = service();
    const b = service();
    a.register();
    b.register();
    expect(a.list()).toHaveLength(2);
    a.dispose();
    b.dispose();
  });

  it('prunes and deletes an entry whose process is dead', () => {
    const s = service();
    s.register();
    const stalePath = path.join(windowsDir(), `win_dead${PRESENCE.FILE_SUFFIX}`);
    fs.writeFileSync(
      stalePath,
      JSON.stringify({
        id: 'win_dead',
        name: 'gone',
        workspacePath: null,
        pid: 2147483000,
        openedAt: 1
      })
    );
    expect(s.list().some((w) => w.id === 'win_dead')).toBe(false);
    expect(fs.existsSync(stalePath)).toBe(false);
    s.dispose();
  });

  it('skips a corrupt window file without throwing', () => {
    const s = service();
    s.register();
    fs.writeFileSync(path.join(windowsDir(), `bad${PRESENCE.FILE_SUFFIX}`), '{not json');
    expect(s.list()).toHaveLength(1);
    s.dispose();
  });

  it('notifies listeners once per real change, not once per fs event', () => {
    const presence = service();
    presence.register();
    const seen: string[][] = [];
    presence.onChanged((windows) => seen.push(windows.map((w) => w.name)));

    fs.writeFileSync(
      path.join(windowsDir(), `win_other${PRESENCE.FILE_SUFFIX}`),
      JSON.stringify({ id: 'win_other', name: 'other', workspacePath: '/o', pid: process.pid, openedAt: 2 })
    );

    presence.refresh();
    presence.refresh();

    expect(seen).toHaveLength(1);
    expect(seen[0]).toContain('other');
    presence.dispose();
  });

  it('notifies again when a window disappears', () => {
    const presence = service();
    presence.register();
    const other = path.join(windowsDir(), `win_other${PRESENCE.FILE_SUFFIX}`);
    fs.writeFileSync(
      other,
      JSON.stringify({ id: 'win_other', name: 'other', workspacePath: '/o', pid: process.pid, openedAt: 2 })
    );
    presence.refresh();

    const seen: string[][] = [];
    presence.onChanged((windows) => seen.push(windows.map((w) => w.name)));
    fs.unlinkSync(other);
    presence.refresh();

    expect(seen).toHaveLength(1);
    expect(seen[0]).not.toContain('other');
    presence.dispose();
  });

  it('supports more than one listener instead of clobbering the first', () => {
    const presence = service();
    presence.register();
    let a = 0;
    let b = 0;
    presence.onChanged(() => (a += 1));
    presence.onChanged(() => (b += 1));

    fs.writeFileSync(
      path.join(windowsDir(), `win_two${PRESENCE.FILE_SUFFIX}`),
      JSON.stringify({ id: 'win_two', name: 'two', workspacePath: '/t', pid: process.pid, openedAt: 3 })
    );
    presence.refresh();

    expect(a).toBe(1);
    expect(b).toBe(1);
    presence.dispose();
  });
});
