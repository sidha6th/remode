import * as vscode from 'vscode';
import * as fs from 'fs';
import { spawn, ChildProcess } from 'child_process';
import { BaseService } from '../../common/core';
import { NEWLINE, RG_EVENTS, RG_STDIO, SEARCH_ERRORS, SEARCH_LIMITS } from './constants/search.constants';
import { buildRgArgs, matchFrom, parseRgEvent, resolveRipgrep } from './helpers';
import { SearchFileResult, SearchMatch, SearchQuery, SearchResultsPayload } from './types/search.types';

type SpawnFn = typeof spawn;

export class SearchService extends BaseService {
  private active: ChildProcess | undefined;

  constructor(private readonly spawnFn: SpawnFn = spawn) {
    super();
    this.trackFn(() => this.active?.kill());
  }

  search(query: SearchQuery): Promise<SearchResultsPayload> {
    const empty = this.emptyResults(query.query);
    if (query.query === '') {
      return Promise.resolve(empty);
    }
    const cwd = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
    if (!cwd) {
      return Promise.resolve({ ...empty, error: SEARCH_ERRORS.NO_WORKSPACE });
    }
    const rg = resolveRipgrep(vscode.env.appRoot, process.platform, process.arch, fs.existsSync);
    if (!rg) {
      return Promise.resolve({ ...empty, error: SEARCH_ERRORS.NO_RIPGREP });
    }
    return this.run(rg, query, cwd);
  }

  private run(rg: string, query: SearchQuery, cwd: string): Promise<SearchResultsPayload> {
    this.active?.kill();
    const child = this.spawnFn(rg, buildRgArgs(query), { cwd, stdio: RG_STDIO });
    this.active = child;
    return new Promise((resolve) => {
      const files = new Map<string, SearchMatch[]>();
      const counters = { total: 0, capped: false, stderr: '', buffer: '' };
      const flush = (chunk: string, final: boolean): void => {
        counters.buffer += chunk;
        const lines = counters.buffer.split(NEWLINE);
        counters.buffer = final ? '' : lines.pop() ?? '';
        for (const line of lines) {
          if (counters.capped) {
            return;
          }
          counters.total = this.absorb(line, files, counters.total);
          if (counters.total >= SEARCH_LIMITS.MAX_MATCHES) {
            counters.capped = true;
            child.kill();
          }
        }
      };
      const done = (): void => {
        if (this.active === child) {
          this.active = undefined;
        }
        resolve(this.toPayload(query.query, files, counters.total, counters.capped, counters.stderr));
      };
      child.stdout?.on('data', (chunk) => flush(chunk.toString(), false));
      child.stderr?.on('data', (chunk) => {
        counters.stderr += chunk.toString();
      });
      child.on('error', () => {
        counters.stderr = counters.stderr || SEARCH_ERRORS.NO_RIPGREP;
        done();
      });
      child.on('close', () => {
        flush('', true);
        done();
      });
    });
  }

  private absorb(line: string, files: Map<string, SearchMatch[]>, total: number): number {
    const event = parseRgEvent(line);
    if (!event || event.type !== RG_EVENTS.MATCH) {
      return total;
    }
    const result = matchFrom(event.data);
    if (!result) {
      return total;
    }
    const list = files.get(result.path) ?? [];
    if (list.length >= SEARCH_LIMITS.MAX_PER_FILE) {
      return total;
    }
    list.push(result.match);
    files.set(result.path, list);
    return total + 1;
  }

  private toPayload(
    query: string,
    files: Map<string, SearchMatch[]>,
    total: number,
    capped: boolean,
    stderr: string
  ): SearchResultsPayload {
    const results: SearchFileResult[] = [...files.entries()].map(([path, matches]) => ({ path, matches }));
    const trimmed = stderr.trim();
    const error = total === 0 && trimmed !== '' ? trimmed.split(NEWLINE)[0] : undefined;
    return { query, files: results, total, fileCount: results.length, capped, error };
  }

  private emptyResults(query: string): SearchResultsPayload {
    return { query, files: [], total: 0, fileCount: 0, capped: false };
  }
}
