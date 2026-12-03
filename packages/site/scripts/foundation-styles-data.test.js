const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const nunjucks = require('nunjucks');
const sass = require('sass');
const { buildFoundationStyles } = require('./foundation-styles-data');

const toolkitPath = path.resolve(__dirname, '../../toolkit');
const colourPartial = fs.readFileSync(
  path.resolve(__dirname, '../views/design-system/styles/_partials/colour-group.njk'),
  'utf8',
);
const colour = buildFoundationStyles().colour;
const groups = [
  ...colour.semanticGroups,
  ...colour.themeGroups,
  ...colour.paletteGroups,
  ...colour.legacyGroups,
];
const rows = groups.flatMap((group) => group.items);

function compileColours(mode) {
  const declarations = rows.map((row, index) => `--colour-${index}: #{${row.token}};`).join('\n');
  const css = sass.compileString(
    `$ofh-theme-mode: ${mode}; @import "core/settings/all"; :root { ${declarations} }`,
    { loadPaths: [toolkitPath], logger: sass.Logger.silent },
  ).css;
  return rows.map((_, index) => {
    const hex = css.match(new RegExp(`--colour-${index}: (#[\\da-f]+);`, 'i'))?.[1].toUpperCase();
    return /^#[\dA-F]{3}$/.test(hex)
      ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
      : hex;
  });
}

test('colour docs cover every public Sass colour once, with supported theme values', () => {
  const sourceTokens = ['_tokens-core.scss', '_tokens-static.scss', '_tokens-theme.scss']
    .flatMap((file) => Array.from(
      fs.readFileSync(path.join(toolkitPath, 'core/settings', file), 'utf8').matchAll(/^\s*(\$ofh-color-[\w-]+):/gm),
      (match) => match[1],
    ));
  assert.deepEqual(
    [...new Set(rows.map((row) => row.token))].sort(),
    [...new Set(sourceTokens)].sort(),
  );
  assert.equal(colour.paletteGroups.flatMap((group) => group.items).length, 81);
  assert.equal(colour.semanticGroups.flatMap((group) => group.items).length, 112);
  assert.equal(colour.themeGroups.flatMap((group) => group.items).length, 10);
  assert.equal(colour.legacyGroups.flatMap((group) => group.items).length, 1);
  assert.equal(new Set(rows.map((row) => row.token)).size, 204);

  for (const row of rows) {
    assert.equal(row.variants.length, row.token.includes('-accent-') || row.token.includes('-header-option-') ? 2 : 1);
    for (const variant of row.variants) {
      assert.match(variant.hex, /^#[\dA-F]{6}$/);
      assert.match(variant.sourceToken, /^(\$ofh-color-|#[\dA-F]{6}$)/);
    }
  }
});

test('every documented swatch equals compiled Sass in both runtime themes', () => {
  for (const mode of ['Participant', 'Research']) {
    const compiled = compileColours(mode.toLowerCase());
    rows.forEach((row, index) => {
      const variant = row.variants.find((value) => value.mode === mode) || row.variants[0];
      assert.equal(variant.hex, compiled[index], `${mode}: ${row.token}`);
    });
  }
});

test('chained aliases, corrected brand background and legacy alias stay explicit', () => {
  const byToken = Object.fromEntries(rows.map((row) => [row.token, row]));
  assert.deepEqual(byToken['$ofh-color-background-button-hover-destructive'].variants[0], {
    mode: null,
    sourceToken: '$ofh-color-background-feedback-error-3',
    hex: '#750000',
    useBorder: false,
  });
  assert.equal(byToken['$ofh-color-background-brand'].variants[0].hex, '#011D4B');
  assert.equal(byToken['$ofh-color-data-visualisation-blue-navy-1'].variants[0].sourceToken, '$ofh-color-brand-blue-navy-2');
  assert.equal(byToken['$ofh-color-border-primary-inverted'].variants[0].hex, '#000000');
});

test('colour tables render every token and mode with a computed swatch', () => {
  const html = groups.map((group) => nunjucks.renderString(colourPartial, { group })).join('');
  assert.equal((html.match(/<tr class="ofh-table__row">/g) || []).length, 204);
  assert.equal((html.match(/<span class="app-colour-list__swatch/g) || []).length, 214);
  assert.ok(html.includes('Participant:'));
  assert.ok(html.includes('Research:'));
  assert.ok(!html.includes('background-color: ;'));
});
