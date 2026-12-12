import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { describe, it } from 'node:test';

const filesWithLiquidGlass = [
  'src/components/CommandPalette.tsx',
  'src/components/FloatingGlass.tsx',
  'src/components/HeroGlass.tsx',
  'src/components/MobileGlassDock.tsx',
  'src/components/NowQueueGlass.tsx',
  'src/components/PostFilterGlass.tsx',
  'src/components/ProgressGlass.tsx',
  'src/components/pages/HomePage.astro',
];

/** preset name -> shadow string, read from the glass config source. */
async function presetShadows() {
  const config = await readFile('src/config/glass.ts', 'utf8');
  const shadows = new Map();
  for (const match of config.matchAll(/^ {2}(\w+): \{[^}]*?shadow: '([^']+)'/gm)) {
    shadows.set(match[1], match[2]);
  }
  return shadows;
}

describe('LiquidGlass shadows', () => {
  it('takes every shadow from a glass preset instead of a shadow-* class', async () => {
    const shadows = await presetShadows();
    const problems = [];

    for (const file of filesWithLiquidGlass) {
      const source = await readFile(file, 'utf8');
      for (const match of source.matchAll(/<LiquidGlass\b([\s\S]*?)>\n/g)) {
        const where = `${file}:${source.slice(0, match.index).split('\n').length}`;
        const props = match[1];
        const preset = props.match(/\{\.\.\.glassPresets\.(\w+)\}/)?.[1];
        if (!preset) problems.push(`${where} does not spread a glass preset`);
        else if (!shadows.has(preset)) problems.push(`${where}: preset ${preset} has no shadow`);
        if (/shadow-\[/.test(props)) problems.push(`${where} still sets a shadow-* class`);
      }
    }

    assert.deepEqual(problems, []);
  });

  it('uses strengthened outer shadow opacity on every preset but the top toolbar', async () => {
    const weak = [];
    for (const [preset, shadow] of await presetShadows()) {
      if (preset === 'toolbar') continue;
      const alphas = [...shadow.matchAll(/rgba\([^)]*,\s*([0-9.]+)\)/g)].map((m) => Number(m[1]));
      if (Math.max(0, ...alphas) < 0.8) weak.push(`${preset}: ${shadow}`);
    }
    assert.deepEqual(weak, []);
  });

  it('casts the side toolbar shadow toward the page instead of straight down', async () => {
    const shadow = (await presetShadows()).get('sideRail');
    assert.ok(shadow, 'missing sideRail shadow');
    assert.match(shadow, /^[1-9][0-9]*px /);
  });

  it('gives the top toolbar a soft broad shadow', async () => {
    assert.equal((await presetShadows()).get('toolbar'), '0 28px 96px -24px rgba(10, 10, 10, 0.58)');
  });
});
