export interface TemplatePlatform {
  readonly platform: 'ios' | 'android' | 'unsupported';
  describe(): string;
}
