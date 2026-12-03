const fs = require('node:fs');
const path = require('node:path');

const settingsDirectory = path.join(__dirname, '../../toolkit/core/settings');
const toolsDirectory = path.join(__dirname, '../../toolkit/core/tools');
const objectsDirectory = path.join(__dirname, '../../toolkit/core/objects');

const files = {
  tokensCore: path.join(settingsDirectory, '_tokens-core.scss'),
  tokensBreakpoint: path.join(settingsDirectory, '_tokens-breakpoint.scss'),
  tokensStatic: path.join(settingsDirectory, '_tokens-static.scss'),
  tokensTheme: path.join(settingsDirectory, '_tokens-theme.scss'),
  breakpoints: path.join(settingsDirectory, '_breakpoints.scss'),
  mixins: path.join(toolsDirectory, '_mixins.scss'),
  grid: path.join(toolsDirectory, '_grid.scss'),
  spacingTool: path.join(toolsDirectory, '_spacing.scss'),
  typographyUtilities: path.join(
    __dirname,
    '../../toolkit/core/utilities/_typography.scss',
  ),
  mainWrapper: path.join(objectsDirectory, '_main-wrapper.scss'),
};

const typographyRows = [
  {
    id: 'heading-xl',
    label: 'heading-xl',
    previewText: 'Page heading',
    className: 'ofh-heading-xl',
    scaleKey: 'heading-xl',
    notes: 'Default h1 style.',
  },
  {
    id: 'heading-lg',
    label: 'heading-lg',
    previewText: 'Section heading',
    className: 'ofh-heading-lg',
    scaleKey: 'heading-lg',
    notes: 'Default h2 style.',
  },
  {
    id: 'heading-md',
    label: 'heading-md',
    previewText: 'Subsection heading',
    className: 'ofh-heading-md',
    scaleKey: 'heading-md',
    notes: 'Default h3 style.',
  },
  {
    id: 'heading-sm',
    label: 'heading-sm',
    previewText: 'Support heading',
    className: 'ofh-heading-sm',
    scaleKey: 'heading-sm',
    notes: 'Default h4 style.',
  },
  {
    id: 'heading-xs',
    label: 'heading-xs',
    previewText: 'Small heading',
    className: 'ofh-heading-xs',
    scaleKey: 'heading-xs',
    notes: 'Used for h5, h6, and the smallest heading override.',
  },
  {
    id: 'lead',
    label: 'lead-md',
    previewText: 'Use lead text once to introduce a page.',
    className: 'ofh-body-l',
    scaleKey: 'lead-md',
    notes: 'Used by .ofh-body-l and .ofh-lede-text.',
  },
  {
    id: 'paragraph',
    label: 'paragraph-md',
    previewText: 'Use body copy for most written content.',
    className: 'ofh-body-m',
    scaleKey: 'paragraph-md',
    notes: 'Default paragraph style.',
  },
  {
    id: 'paragraph-small',
    label: 'paragraph-sm',
    previewText: 'Use small body copy sparingly.',
    className: 'ofh-body-s',
    scaleKey: 'paragraph-sm',
    notes: 'Secondary or supporting text.',
  },
  {
    id: 'list',
    label: 'list-md',
    previewText: 'List item',
    previewHtml: '<ul class="ofh-list app-foundation-showcase__inline-list"><li>List item</li></ul>',
    className: 'ofh-list',
    scaleKey: 'list-md',
    notes: 'Bulleted and numbered lists use this responsive list token.',
  },
  {
    id: 'list-small',
    label: 'list-sm',
    previewText: 'List item',
    previewHtml: '<ul class="ofh-list app-foundation-showcase__inline-list ofh-body-s"><li>List item</li></ul>',
    className: 'ofh-body-s',
    scaleKey: 'list-sm',
    notes: 'Smaller list token for more compact supporting content.',
  },
];

const indexCards = [
  {
    title: 'Colour',
    href: '/design-system/styles/colour',
    summary: 'Semantic colour tokens for UI work and the core palette they are built from.',
  },
  {
    title: 'Focus state',
    href: '/design-system/styles/focus-state',
    summary: 'Focus colour guidance and implementation patterns for accessible interactive states.',
  },
  {
    title: 'Icons',
    href: '/design-system/styles/icons',
    summary: 'Material icon inventory plus the fixed and responsive sizing rules used by the toolkit.',
  },
  {
    title: 'Layout',
    href: '/design-system/styles/layout',
    summary: 'Breakpoints, containers, content widths, grid widths, and page wrapper spacing.',
  },
  {
    title: 'Page template',
    href: '/design-system/styles/page-template',
    summary: 'The shared page shell, template blocks, and default content-page and transactional layouts.',
  },
  {
    title: 'Spacing',
    href: '/design-system/styles/spacing',
    summary:
      'The horizontal and vertical responsive spacing scales, static size tokens, and spacing utility classes.',
  },
  {
    title: 'Typography',
    href: '/design-system/styles/typography',
    summary: 'Responsive type styles, headline hierarchy, body sizes, and override utilities.',
  },
];

function readFile(filepath) {
  return fs.readFileSync(filepath, 'utf8');
}

function stripBlockComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, '');
}

function splitStatements(text) {
  const statements = [];
  let current = '';
  let depth = 0;
  let quote = null;
  let inLineComment = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    const nextCharacter = text[index + 1];

    if (inLineComment) {
      if (character === '\n') {
        inLineComment = false;
      }
      continue;
    }

    if (!quote && character === '/' && nextCharacter === '/') {
      inLineComment = true;
      index += 1;
      continue;
    }

    if (quote) {
      current += character;
      if (character === quote && text[index - 1] !== '\\') {
        quote = null;
      }
      continue;
    }

    if (character === '\'' || character === '"') {
      quote = character;
      current += character;
      continue;
    }

    if (character === '(') {
      depth += 1;
    } else if (character === ')') {
      depth -= 1;
    }

    current += character;

    if (character === ';' && depth === 0) {
      const statement = current.trim();
      if (statement) {
        statements.push(statement.slice(0, -1).trim());
      }
      current = '';
    }
  }

  const trailingStatement = current.trim();
  if (trailingStatement) {
    statements.push(trailingStatement);
  }

  return statements;
}

function splitTopLevel(value, delimiter) {
  const parts = [];
  let current = '';
  let depth = 0;
  let quote = null;

  for (let index = 0; index < value.length; index += 1) {
    const character = value[index];

    if (quote) {
      current += character;
      if (character === quote && value[index - 1] !== '\\') {
        quote = null;
      }
      continue;
    }

    if (character === '\'' || character === '"') {
      quote = character;
      current += character;
      continue;
    }

    if (character === '(') {
      depth += 1;
    } else if (character === ')') {
      depth -= 1;
    }

    if (character === delimiter && depth === 0) {
      if (current.trim()) {
        parts.push(current.trim());
      }
      current = '';
      continue;
    }

    current += character;
  }

  if (current.trim()) {
    parts.push(current.trim());
  }

  return parts;
}

function findTopLevelCharacter(value, target) {
  let depth = 0;
  let quote = null;

  for (let index = 0; index < value.length; index += 1) {
    const character = value[index];

    if (quote) {
      if (character === quote && value[index - 1] !== '\\') {
        quote = null;
      }
      continue;
    }

    if (character === '\'' || character === '"') {
      quote = character;
      continue;
    }

    if (character === '(') {
      depth += 1;
    } else if (character === ')') {
      depth -= 1;
    } else if (character === target && depth === 0) {
      return index;
    }
  }

  return -1;
}

function isWrappedMap(value) {
  if (!value.startsWith('(') || !value.endsWith(')')) {
    return false;
  }

  let depth = 0;
  let quote = null;

  for (let index = 0; index < value.length; index += 1) {
    const character = value[index];

    if (quote) {
      if (character === quote && value[index - 1] !== '\\') {
        quote = null;
      }
      continue;
    }

    if (character === '\'' || character === '"') {
      quote = character;
      continue;
    }

    if (character === '(') {
      depth += 1;
    } else if (character === ')') {
      depth -= 1;

      if (depth === 0 && index !== value.length - 1) {
        return false;
      }
    }
  }

  return depth === 0;
}

function normaliseExpression(value) {
  return value.replace(/\s*!default\s*$/u, '').trim();
}

function parseKey(value) {
  const trimmedValue = value.trim();

  if (
    (trimmedValue.startsWith('\'') && trimmedValue.endsWith('\'')) ||
    (trimmedValue.startsWith('"') && trimmedValue.endsWith('"'))
  ) {
    return trimmedValue.slice(1, -1);
  }

  return trimmedValue;
}

function parseExpression(value) {
  const trimmedValue = normaliseExpression(value);

  if (isWrappedMap(trimmedValue)) {
    const innerValue = trimmedValue.slice(1, -1);
    const entries = splitTopLevel(innerValue, ',');
    const parsedMap = {};

    entries.forEach((entry) => {
      const separatorIndex = findTopLevelCharacter(entry, ':');
      if (separatorIndex === -1) {
        return;
      }

      const key = parseKey(entry.slice(0, separatorIndex));
      const entryValue = entry.slice(separatorIndex + 1);
      parsedMap[key] = parseExpression(entryValue);
    });

    return {
      type: 'map',
      value: parsedMap,
    };
  }

  if (/^\$[\w-]+$/u.test(trimmedValue)) {
    return {
      type: 'reference',
      value: trimmedValue,
    };
  }

  return {
    type: 'literal',
    value: trimmedValue,
  };
}

function parseVariablesContent(content) {
  const cleanContent = stripBlockComments(content);
  const statements = splitStatements(cleanContent);
  const variables = {};

  statements.forEach((statement) => {
    const match = statement.match(/^(\$[\w-]+)\s*:\s*([\s\S]+)$/u);

    if (!match) {
      return;
    }

    variables[match[1]] = parseExpression(match[2]);
  });

  return variables;
}

function parseVariables(filepath) {
  return parseVariablesContent(readFile(filepath));
}

function resolveExpression(expression, registry, seen = new Set()) {
  if (!expression) {
    return null;
  }

  if (expression.type === 'literal') {
    return expression.value;
  }

  if (expression.type === 'map') {
    return Object.fromEntries(
      Object.entries(expression.value).map(([key, value]) => [
        key,
        resolveExpression(value, registry, seen),
      ]),
    );
  }

  if (expression.type === 'reference') {
    if (seen.has(expression.value) || !registry[expression.value]) {
      return expression.value;
    }

    const nextSeen = new Set(seen);
    nextSeen.add(expression.value);

    return resolveExpression(registry[expression.value], registry, nextSeen);
  }

  return null;
}

function toDisplayHex(value) {
  if (!value || !value.startsWith('#')) {
    return value;
  }

  const shortHexMatch = value.match(/^#([\da-f])([\da-f])([\da-f])$/iu);

  if (shortHexMatch) {
    return `#${shortHexMatch[1]}${shortHexMatch[1]}${shortHexMatch[2]}${shortHexMatch[2]}${shortHexMatch[3]}${shortHexMatch[3]}`.toUpperCase();
  }

  return value.toUpperCase();
}

function directSourceToken(token, registry) {
  const entry = registry[token];

  if (!entry) {
    return token;
  }

  if (entry.type === 'reference') {
    return entry.value;
  }

  return entry.type === 'literal' ? toDisplayHex(entry.value) : token;
}

function getTokenValue(token, registry) {
  return resolveExpression(registry[token], registry, new Set([token]));
}

function needsSwatchBorder(hexValue) {
  if (!hexValue || !hexValue.startsWith('#')) {
    return false;
  }

  const fullHex = toDisplayHex(hexValue).replace('#', '');
  const red = Number.parseInt(fullHex.slice(0, 2), 16);
  const green = Number.parseInt(fullHex.slice(2, 4), 16);
  const blue = Number.parseInt(fullHex.slice(4, 6), 16);
  const luminance = (red * 299 + green * 587 + blue * 114) / 1000;

  return luminance >= 220;
}

function toBreakpointSummary(scaleEntry, property) {
  const mobileValue = property ? scaleEntry.null[property] : scaleEntry.null;
  const tabletValue = property
    ? (scaleEntry.tablet || scaleEntry.null)[property]
    : scaleEntry.tablet || scaleEntry.null;
  const desktopValue = property
    ? (scaleEntry.desktop || scaleEntry.tablet || scaleEntry.null)[property]
    : scaleEntry.desktop || scaleEntry.tablet || scaleEntry.null;

  return {
    mobile: mobileValue,
    tablet: tabletValue,
    desktop: desktopValue,
  };
}

function buildTypographyData(registry) {
  const typographyScale = getTokenValue('$ofh-typography-responsive-scale', registry);
  const utilityScale = getTokenValue('$ofh-typography-utility-scale', registry);

  const rows = typographyRows.map((row) => {
    const scale = typographyScale[row.scaleKey];
    const fontSize = toBreakpointSummary(scale, 'font-size');
    const lineHeight = toBreakpointSummary(scale, 'line-height');

    return {
      ...row,
      token: row.scaleKey,
      mobile: fontSize.mobile,
      tablet: fontSize.tablet,
      desktop: fontSize.desktop,
      lineHeight: formatTriplet(lineHeight),
    };
  });

  const byId = Object.fromEntries(rows.map((row) => [row.id, row]));
  const utilityRows = Object.keys(utilityScale)
    .map((size) => Number.parseInt(size, 10))
    .sort((first, second) => second - first)
    .map((size) => {
      const scale = utilityScale[size];
      const fontSize = toBreakpointSummary(scale, 'font-size');
      const lineHeight = toBreakpointSummary(scale, 'line-height');

      return {
        id: `utility-${size}`,
        label: `${size}`,
        previewText: 'Sample text',
        className: `ofh-u-font-size-${size}`,
        mobile: fontSize.mobile,
        tablet: fontSize.tablet,
        desktop: fontSize.desktop,
        lineHeight: formatTriplet(lineHeight),
        notes:
          fontSize.tablet === fontSize.desktop
            ? 'Tablet and desktop share the same value.'
            : 'Utility collapses on smaller screens.',
      };
    });

  return {
    rows,
    byId,
    utilityRows,
  };
}

function buildSpacingData(registry) {
  const horizontalScale = getTokenValue('$ofh-space-horizontal-responsive-scale', registry);
  const verticalScale = getTokenValue('$ofh-space-vertical-responsive-scale', registry);
  const orderedSteps = Object.keys(horizontalScale)
    .map((step) => Number.parseInt(step, 10))
    .sort((first, second) => first - second);

  const toRows = (scale, utilityPrefix) =>
    orderedSteps.map((step) => {
      const values = toBreakpointSummary(scale[step]);

      return {
        step,
        mobile: values.mobile,
        tablet: values.tablet,
        desktop: values.desktop,
        staticToken: `$ofh-size-${step}`,
        utilityExample: `${utilityPrefix}${step}`,
      };
    });

  const byKey = Object.fromEntries(
    orderedSteps.map((step) => [
      step,
      {
        step,
        staticToken: `$ofh-size-${step}`,
        horizontal: toBreakpointSummary(horizontalScale[step]),
        vertical: toBreakpointSummary(verticalScale[step]),
      },
    ]),
  );

  return {
    horizontalScale: toRows(horizontalScale, 'ofh-u-margin-right-'),
    verticalScale: toRows(verticalScale, 'ofh-u-margin-bottom-'),
    byKey,
  };
}

function buildLayoutData(registry) {
  const mqBreakpoints = getTokenValue('$mq-breakpoints', registry);
  const gridWidths = getTokenValue('$_ofh-grid-widths', registry);
  const contentMaxWidth = getTokenValue('$ofh-width-content-max', registry);
  const readingWidth = extractReadingWidth();
  const mainWrapper = buildMainWrapperData(registry);

  const breakpoints = [
    {
      label: 'mobile',
      token: '$mq-breakpoints.mobile',
      value: mqBreakpoints.mobile,
      note: 'Baseline viewport width for the smallest supported layouts.',
    },
    {
      label: 'tablet',
      token: '$mq-breakpoints.tablet',
      value: mqBreakpoints.tablet,
      note: 'First responsive breakpoint used by the toolkit.',
    },
    {
      label: 'desktop',
      token: '$mq-breakpoints.desktop',
      value: mqBreakpoints.desktop,
      note: 'Default grid breakpoint for multi-column layouts.',
    },
    {
      label: 'large-desktop',
      token: '$mq-breakpoints.large-desktop',
      value: mqBreakpoints['large-desktop'],
      note: 'Used for wider navigation and layout changes.',
    },
  ];

  const widths = [
    {
      id: 'fluid',
      label: 'Fluid container',
      className: 'ofh-width-container-fluid',
      value: '100%',
      visualPercent: 100,
      note: 'Spans the viewport with responsive gutters.',
    },
    {
      id: 'content',
      label: 'Content max width',
      className: 'ofh-width-container',
      value: contentMaxWidth,
      visualPercent: 87.3,
      note: 'Used by the default fixed-width container.',
    },
    {
      id: 'reading',
      label: 'Reading width',
      className: 'ofh-u-reading-width',
      value: readingWidth,
      visualPercent: 64,
      note: 'Constrains text to around 70 to 80 characters per line.',
    },
  ];

  const gridColumns = Object.entries(gridWidths).map(([key, value]) => ({
    label: key.replace(/-/gu, ' '),
    className: `ofh-grid-column-${key}`,
    value,
    visualPercent: Number.parseFloat(value),
  }));

  return {
    breakpoints,
    breakpointsById: Object.fromEntries(
      breakpoints.map((breakpoint) => [breakpoint.label, breakpoint]),
    ),
    widths,
    widthsById: Object.fromEntries(widths.map((width) => [width.id, width])),
    gridColumns,
    mainWrapper,
  };
}

function extractReadingWidth() {
  const content = stripBlockComments(readFile(files.mixins));
  const match = content.match(/@mixin reading-width\(\)\s*\{\s*max-width:\s*([^;]+);/u);

  return match ? match[1].trim() : '44em';
}

function buildMainWrapperData(registry) {
  const content = stripBlockComments(readFile(files.mainWrapper));
  const verticalScale = getTokenValue('$ofh-space-vertical-responsive-scale', registry);

  const mixinNames = [
    ['govuk-main-wrapper', '.ofh-main-wrapper', 'Base page wrapper for main content.'],
    ['govuk-main-wrapper--l', '.ofh-main-wrapper--l', 'Add to .ofh-main-wrapper for extra top spacing.'],
    ['govuk-main-wrapper--s', '.ofh-main-wrapper--s', 'Add to .ofh-main-wrapper for tighter transactional spacing.'],
  ];

  return mixinNames.map(([mixinName, className, note]) => {
    const blockMatch = content.match(new RegExp(`@mixin ${mixinName}\\s*\\{([\\s\\S]*?)\\}`, 'u'));
    const block = blockMatch ? blockMatch[1] : '';
    const paddingCalls = [...block.matchAll(/@include ofh-responsive-padding\((\d+),\s*'([^']+)'\);/gu)];
    const topCall = paddingCalls.find((call) => call[2] === 'top');
    const bottomCall = paddingCalls.find((call) => call[2] === 'bottom');

    return {
      className,
      top: formatSpacingTriplet(topCall ? verticalScale[topCall[1]] : null),
      bottom: formatSpacingTriplet(bottomCall ? verticalScale[bottomCall[1]] : null),
      note,
    };
  });
}

function formatTriplet(values) {
  return `D ${values.desktop} / T ${values.tablet} / M ${values.mobile}`;
}

function formatSpacingTriplet(scaleEntry) {
  if (!scaleEntry) {
    return 'Inherits base spacing';
  }

  return formatTriplet(toBreakpointSummary(scaleEntry));
}

function buildIconData(registry) {
  const iconScale = getTokenValue('$ofh-iconography-responsive-scale', registry);
  const sizeScale = Object.keys(iconScale)
    .map((size) => Number.parseInt(size, 10))
    .sort((first, second) => first - second)
    .map((size) => {
      const values = toBreakpointSummary(iconScale[size]);

      return {
        size,
        iconName: 'Search',
        mobile: values.mobile,
        tablet: values.tablet,
        desktop: values.desktop,
        fixedClass: `.ofh-icon--${size}`,
        responsiveMixin: `@include ofh-iconography-responsive(${size})`,
        notes: size === 32 ? 'The responsive 32 token collapses to 24px on mobile and tablet.' : 'Fixed classes stay at this size at every breakpoint.',
      };
    });

  return {
    sizeScale,
  };
}

const legacyColourToken = '$ofh-color-border-primary-inverted';

function colourTokens(filepath) {
  return Object.keys(parseVariables(filepath)).filter((token) => token.startsWith('$ofh-color-'));
}

function colourGroupTitle(token, collection) {
  const parts = token.slice('$ofh-color-'.length).split('-');
  if (collection === 'core') {
    if (parts[0] === 'brand' && parts[1] === 'blue') {
      return `Brand blue ${parts[2]}`;
    }
    if (parts[0] === 'brand' && parts[1] === 'green') {
      return `Brand green ${parts[2]}`;
    }
    if (parts[0] === 'brand') {
      return `Brand ${parts[1]}`;
    }
    return parts[0] === 'feedback' ? `Feedback ${parts[1]}` : parts[0][0].toUpperCase() + parts[0].slice(1);
  }
  if (parts[0] === 'data') {
    return 'Data visualisation';
  }
  const context = ['brand', 'feedback', 'button', 'link', 'breadcrumb', 'quote', 'input', 'card', 'header', 'accent'].includes(parts[1])
    ? parts[1]
    : 'general';
  return `${parts[0][0].toUpperCase()}${parts[0].slice(1)} — ${context}`;
}

function groupColourRows(tokens, registry, collection, themeRegistries) {
  const groups = new Map();
  tokens.forEach((token) => {
    const title = colourGroupTitle(token, collection);
    if (!groups.has(title)) {
      groups.set(title, []);
    }
    const registries = themeRegistries ? Object.entries(themeRegistries) : [[null, registry]];
    const variants = registries.map(([mode, colourRegistry]) => {
      const hex = toDisplayHex(getTokenValue(token, colourRegistry));
      return {
        mode,
        sourceToken: directSourceToken(token, colourRegistry),
        hex,
        useBorder: needsSwatchBorder(hex),
      };
    });
    groups.get(title).push({ token, variants });
  });
  return Array.from(groups, ([title, items]) => ({ title, items }));
}

function buildThemeRegistries(registry) {
  const themeSource = readFile(files.tokensTheme);
  const branches = themeSource.match(/@if \$ofh-theme-mode == participant \{([\s\S]*?)\} @else if \$ofh-theme-mode == research \{([\s\S]*?)\} @else \{/u);
  if (!branches) {
    throw new Error('Cannot read Participant and Research colour theme branches');
  }
  return {
    Participant: { ...registry, ...parseVariablesContent(branches[1]) },
    Research: { ...registry, ...parseVariablesContent(branches[2]) },
  };
}

function buildColourData(registry) {
  const staticTokens = colourTokens(files.tokensStatic);
  const themeRegistries = buildThemeRegistries(registry);
  const themeTokens = Object.keys(themeRegistries.Participant)
    .filter((token) => token.startsWith('$ofh-color-') && !registry[token]);
  return {
    semanticGroups: groupColourRows(staticTokens.filter((token) => token !== legacyColourToken), registry, 'static'),
    themeGroups: groupColourRows(themeTokens, registry, 'theme', themeRegistries),
    paletteGroups: groupColourRows(colourTokens(files.tokensCore), registry, 'core'),
    legacyGroups: groupColourRows([legacyColourToken], registry, 'static'),
  };
}

function buildRegistry() {
  return {
    ...parseVariables(files.tokensCore),
    ...parseVariables(files.tokensBreakpoint),
    ...parseVariables(files.tokensStatic),
    ...parseVariables(files.breakpoints),
    ...parseVariables(files.grid),
    ...parseVariables(files.spacingTool),
    ...parseVariables(files.typographyUtilities),
  };
}

function buildFoundationStyles() {
  const registry = buildRegistry();

  return {
    typography: buildTypographyData(registry),
    spacing: buildSpacingData(registry),
    layout: buildLayoutData(registry),
    icons: buildIconData(registry),
    colour: buildColourData(registry),
    indexCards,
  };
}

module.exports = {
  buildFoundationStyles,
};
