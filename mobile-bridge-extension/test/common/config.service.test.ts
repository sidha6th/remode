import { beforeEach, describe, expect, it } from 'vitest';
import { ConfigService } from '../../src/common/services/config.service';
import { configValues, resetVscodeMock } from '../mocks/vscode';

describe('ConfigService', () => {
  beforeEach(() => resetVscodeMock());

  it('falls back to the default host and port', () => {
    expect(new ConfigService().connection).toEqual({ host: '127.0.0.1', port: 4599 });
  });

  it('reads configured host and port', () => {
    configValues.host = '0.0.0.0';
    configValues.port = 5000;
    expect(new ConfigService().connection).toEqual({ host: '0.0.0.0', port: 5000 });
  });

  it('returns an empty shell by default', () => {
    expect(new ConfigService().shell).toBe('');
  });

  it('trims surrounding whitespace from the configured shell', () => {
    configValues.shell = '  /bin/zsh  ';
    expect(new ConfigService().shell).toBe('/bin/zsh');
  });
});
