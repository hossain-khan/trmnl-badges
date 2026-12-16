/// <reference types="node" />
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';

function loadParser(fileName: string, fnName: string): (input: string) => string | null {
  const filePath = path.resolve(process.cwd(), fileName);
  const html = fs.readFileSync(filePath, 'utf8');
  const match = html.match(new RegExp(`function ${fnName}\\(input\\) \\{[\\s\\S]*?\\n      \\}`));
  if (!match) {
    throw new Error(`Could not find ${fnName} in ${fileName}`);
  }
  return new Function(`return (${match[0]})`)() as (input: string) => string | null;
}

const parsers = [
  { name: 'index.html#extractRecipeId', fn: loadParser('index.html', 'extractRecipeId') },
  {
    name: 'author-badge.html#extractRecipeIdFromInput',
    fn: loadParser('author-badge.html', 'extractRecipeIdFromInput'),
  },
];

describe('TRMNL recipe URL parsing', () => {
  const validCases: Array<[string, string]> = [
    ['https://trmnl.com/recipes/google-photos-canvas-230712', '230712'],
    ['https://trmnl.com/recipes/calendar-xl-261373', '261373'],
    ['https://trmnl.com/recipes/stock-vs-stuff-545757', '545757'],
    ['https://trmnl.com/recipes/birthday-calendar-225941', '225941'],
    ['https://trmnl.com/recipes/google-photos-canvas-230712/', '230712'],
    ['https://trmnl.com/recipes/calendar-xl-261373?utm_source=github', '261373'],
    ['https://trmnl.com/recipes/my-2026-plugin-9917', '9917'],
    ['https://trmnl.com/recipes/230712', '230712'],
    ['https://trmnl.com/recipes/230712.json', '230712'],
    ['  https://trmnl.com/recipes/birthday-calendar-225941  ', '225941'],
    ['230712', '230712'],
    [' 261373 ', '261373'],
  ];

  const invalidCases = [
    '',
    '   ',
    'https://trmnl.com/recipes/no-id-here',
    'https://trmnl.com/recipes/',
    'not-a-recipe-id',
  ];

  describe.each(parsers)('$name', ({ fn }) => {
    it.each(validCases)('extracts ID from %s -> %s', (input, expected) => {
      expect(fn(input)).toBe(expected);
    });

    it.each(invalidCases)('returns null for invalid input %j', (input) => {
      expect(fn(input)).toBeNull();
    });
  });
});
