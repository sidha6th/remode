import { TemplatePlatform } from './template.types';

export const templatePlatform: TemplatePlatform = {
  platform: 'unsupported',
  describe: () => {
    throw new Error('templatePlatform has no implementation for this platform');
  }
};
