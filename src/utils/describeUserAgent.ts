// порядок важен: в User-Agent браузеров на Chromium есть и Chrome, и Safari
const BROWSERS: readonly (readonly [RegExp, string])[] = [
  [/\bEdg(?:e|A|iOS)?\/([\d.]+)/, 'Edge'],
  [/\b(?:OPR|Opera)\/([\d.]+)/, 'Opera'],
  [/\bYaBrowser\/([\d.]+)/, 'Яндекс Браузер'],
  [/\bFirefox\/([\d.]+)/, 'Firefox'],
  [/\b(?:Chrome|CriOS)\/([\d.]+)/, 'Chrome'],
  [/\bVersion\/([\d.]+).*\bSafari/, 'Safari'],
];

// порядок важен: в User-Agent Android и iPhone тоже есть «Linux» и «Mac OS X»
const SYSTEMS: readonly (readonly [RegExp, string])[] = [
  [/\bWindows NT\b/, 'Windows'],
  [/\bAndroid\b/, 'Android'],
  [/\biPhone\b/, 'iPhone'],
  [/\biPad\b/, 'iPad'],
  [/\bMac OS X\b/, 'macOS'],
  [/\b(?:Linux|X11|CrOS)\b/, 'Linux'],
];

/** Браузер с major-версией и система по User-Agent: «Chrome 131, Windows». */
export function describeUserAgent(userAgent: string): string {
  const browserMatch = BROWSERS.find(([pattern]) => pattern.test(userAgent));
  const version = browserMatch?.[0].exec(userAgent)?.[1];
  const browser = browserMatch === undefined ? 'Неизвестный браузер' : `${browserMatch[1]} ${version?.split('.')[0] ?? ''}`.trim();
  const system = SYSTEMS.find(([pattern]) => pattern.test(userAgent))?.[1];
  return system === undefined ? browser : `${browser}, ${system}`;
}
