import { readFile } from 'node:fs/promises';

const appFile = new URL('../src/App.tsx', import.meta.url);
const cssFiles = [
  new URL('../src/index.css', import.meta.url),
  new URL('../src/theme-memphis.css', import.meta.url),
];
const app = await readFile(appFile, 'utf8');
const styles = (await Promise.all(cssFiles.map((file) => readFile(file, 'utf8'))))
  .join('\n')
  .replace(/\/\*[\s\S]*?\*\//g, '');
const rules = [...styles.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selectorText, body]) => {
  const declarations = Object.fromEntries(
    [...body.matchAll(/(?:^|;)\s*([\w-]+)\s*:\s*([^;]+)/g)].map(([, property, value]) => [
      property,
      value.trim(),
    ]),
  );
  return {
    selectors: selectorText.split(',').map((selector) => selector.trim()),
    declarations,
  };
});

function fail(message) {
  console.error(`FAIL ${message}`);
  process.exitCode = 1;
}

function getThemeToken(theme, token) {
  const themeSelector = `.site-shell[data-theme="${theme}"]`;
  let value;
  for (const rule of rules) {
    if (rule.selectors.some((selector) => selector.includes(themeSelector))) {
      value = rule.declarations[`--${token}`] ?? value;
    }
  }
  if (!value) fail(`${theme} theme is missing its --${token} color`);
  return value;
}

function resolveHex(value, themeTokens) {
  const token = value.match(/^var\(--([\w-]+)\)$/)?.[1];
  const color = token ? themeTokens[token] : value;
  if (!/^#[\da-f]{6}$/i.test(color ?? '')) {
    fail(`Expected a six-digit color value, received "${value}"`);
    return '#000000';
  }
  return color;
}

function luminance(hex) {
  const channels = hex
    .slice(1)
    .match(/.{2}/g)
    .map((channel) => parseInt(channel, 16) / 255)
    .map((channel) =>
      channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
    );
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function contrastRatio(first, second) {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

function getLinkColor(theme) {
  const themeSelector = `.site-shell[data-theme="${theme}"]`;
  const themeColor = rules
    .filter((rule) =>
      rule.selectors.some(
        (selector) =>
          selector.includes(themeSelector) &&
          selector.includes('.socials a') &&
          !selector.includes(':hover'),
      ),
    )
    .map((rule) => rule.declarations.color)
    .filter(Boolean)
    .at(-1);
  const defaultColor = rules
    .filter((rule) => rule.selectors.includes('.socials a'))
    .map((rule) => rule.declarations.color)
    .filter(Boolean)
    .at(-1);
  return themeColor ?? defaultColor;
}

if (app.includes('hero-question-note') || styles.includes('.hero-question-note')) {
  fail('The removed homepage question invitation should not return');
}
if (
  !app.includes('socialLinks.map') ||
  !app.includes('data-testid={`link-social-${item.label.toLowerCase().replace(\' \', \'-\')}`}') ||
  !app.includes('href={item.href}')
) {
  fail('Homepage profile links must remain rendered anchors with destinations');
}

const anchorFocusRule = rules.find(
  (rule) =>
    rule.selectors.includes('a:focus-visible') &&
    rule.declarations.outline?.includes('solid') &&
    rule.declarations['outline-offset'] &&
    rule.declarations['outline-offset'] !== '0',
);
if (!anchorFocusRule) {
  fail('Links need a visible :focus-visible outline and nonzero offset');
}

for (const rule of rules) {
  const affectsHeroLinks = rule.selectors.some(
    (selector) =>
      selector.includes('.socials a') ||
      selector.endsWith('.socials'),
  );
  if (
    affectsHeroLinks &&
    (rule.declarations.display === 'none' ||
      rule.declarations.visibility === 'hidden' ||
      rule.declarations.opacity === '0')
  ) {
    fail(`A hero link style hides links: ${rule.selectors.join(', ')}`);
  }
}

for (const theme of ['light', 'dark', 'pink']) {
  const tokens = {
    bg: getThemeToken(theme, 'bg'),
    muted: getThemeToken(theme, 'muted'),
    focus: getThemeToken(theme, 'focus'),
  };
  const socialColor = getLinkColor(theme);
  if (!socialColor) {
    fail(`${theme} theme is missing a profile-link text color`);
    continue;
  }

  const profileContrast = contrastRatio(resolveHex(socialColor, tokens), tokens.bg);
  const focusContrast = contrastRatio(tokens.focus, tokens.bg);

  if (profileContrast < 4.5) {
    fail(`${theme} profile-link contrast is ${profileContrast.toFixed(2)}:1; needs 4.5:1`);
  }
  if (focusContrast < 3) {
    fail(`${theme} keyboard-focus contrast is ${focusContrast.toFixed(2)}:1; needs 3:1`);
  }

  console.log(
    `OK ${theme}: profiles ${profileContrast.toFixed(2)}:1, focus ${focusContrast.toFixed(2)}:1`,
  );
}

if (process.exitCode) {
  process.exit(1);
}
console.log('Hero profile links are readable, keyboard focus is visible, and no hiding styles were found.');
