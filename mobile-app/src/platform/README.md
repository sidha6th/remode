# Platform layer

All platform-specific code lives here — never inside `common/` or `features/`.

Each capability is a folder implementing one shared interface across platforms.
Metro resolves `*.ios.ts` / `*.android.ts` automatically when importing the base
module; `*.ts` is the type anchor + fallback so TypeScript stays sound.

```
platform/
  <feature>/
    <feature>.types.ts    shared interface
    <feature>.ts          fallback (TS anchor; throws on unsupported platform)
    <feature>.ios.ts      iOS implementation
    <feature>.android.ts  Android implementation
    index.ts              accessor: export * from './<feature>'
```

Consume it platform-agnostically (relative import from the consumer):

```ts
import { templatePlatform } from '../../platform/_template';
templatePlatform.describe();
```

Copy `_template/` to start a new platform capability. Features must depend only
on the interface, never on a concrete `.ios`/`.android` file.
