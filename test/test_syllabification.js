#!/usr/bin/env node
/**
 * Unit tests for Shavian syllabification
 * Run with: node test_syllabification.js
 */

const { syllabify, insertShyBreaks } = require('../dist/shyphenate.js');

// ANSI colors for test output
const RED = '\x1b[31m';
const GREEN = '\x1b[32m';
const RESET = '\x1b[0m';
const BOLD = '\x1b[1m';

let passed = 0;
let failed = 0;

function assertEqual(actual, expected, testName) {
  const actualStr = JSON.stringify(actual);
  const expectedStr = JSON.stringify(expected);

  if (actualStr === expectedStr) {
    console.log(`${GREEN}✓${RESET} ${testName}`);
    passed++;
  } else {
    console.log(`${RED}✗${RESET} ${testName}`);
    console.log(`  Expected: ${expectedStr}`);
    console.log(`  Got:      ${actualStr}`);
    failed++;
  }
}

function runTests() {
  console.log(`${BOLD}Running Shavian Syllabification Tests${RESET}\n`);

  // ========================================================================
  // MAXIMUM ONSET PRINCIPLE TESTS
  // ========================================================================
  console.log(`${BOLD}Maximum Onset Principle Tests${RESET}`);

  // Basic two-syllable words
  assertEqual(
    syllabify('𐑐𐑮𐑦𐑑𐑰'),
    ['𐑐𐑮𐑦', '𐑑𐑰'],
    "pretty: 𐑐𐑮𐑦𐑑𐑰 → 𐑐𐑮𐑦-𐑑𐑰"
  );

  assertEqual(
    syllabify('𐑣𐑨𐑐𐑰'),
    ['𐑣𐑨', '𐑐𐑰'],
    "happy: 𐑣𐑨𐑐𐑰 → 𐑣𐑨-𐑐𐑰"
  );

  assertEqual(
    syllabify('𐑚𐑱𐑚𐑰'),
    ['𐑚𐑱', '𐑚𐑰'],
    "baby: 𐑚𐑱𐑚𐑰 → 𐑚𐑱-𐑚𐑰"
  );

  // Cluster onsets
  assertEqual(
    syllabify('𐑕𐑰𐑒𐑮𐑩𐑑'),
    ['𐑕𐑰', '𐑒𐑮𐑩𐑑'],
    "secret: 𐑕𐑰𐑒𐑮𐑩𐑑 → 𐑕𐑰-𐑒𐑮𐑩𐑑 (𐑒𐑮 is valid onset)"
  );

  assertEqual(
    syllabify('𐑕𐑦𐑕𐑑𐑩𐑥'),
    ['𐑕𐑦', '𐑕𐑑𐑩𐑥'],
    "system: 𐑕𐑦𐑕𐑑𐑩𐑥 → 𐑕𐑦-𐑕𐑑𐑩𐑥 (𐑕𐑑 is valid onset)"
  );

  assertEqual(
    syllabify('𐑕𐑲𐑤𐑩𐑯𐑑'),
    ['𐑕𐑲', '𐑤𐑩𐑯𐑑'],
    "silent: 𐑕𐑲𐑤𐑩𐑯𐑑 → 𐑕𐑲-𐑤𐑩𐑯𐑑"
  );

  assertEqual(
    syllabify('𐑚𐑳𐑑𐑩𐑯'),
    ['𐑚𐑳', '𐑑𐑩𐑯'],
    "button: 𐑚𐑳𐑑𐑩𐑯 → 𐑚𐑳-𐑑𐑩𐑯"
  );

  assertEqual(
    syllabify('𐑤𐑦𐑑𐑩𐑤'),
    ['𐑤𐑦', '𐑑𐑩𐑤'],
    "little: 𐑤𐑦𐑑𐑩𐑤 → 𐑤𐑦-𐑑𐑩𐑤"
  );

  assertEqual(
    syllabify('𐑥𐑰𐑑𐑦𐑙'),
    ['𐑥𐑰', '𐑑𐑦𐑙'],
    "meeting: 𐑥𐑰𐑑𐑦𐑙 → 𐑥𐑰-𐑑𐑦𐑙"
  );

  // ========================================================================
  // VOWEL DIGRAPH TESTS (𐑫𐑼)
  // ========================================================================
  console.log(`\n${BOLD}Vowel Digraph Tests (𐑫𐑼)${RESET}`);

  assertEqual(
    syllabify('𐑐𐑫𐑼'),
    ['𐑐𐑫𐑼'],
    "poor: 𐑐𐑫𐑼 (single syllable, 𐑫𐑼 is one vowel)"
  );

  assertEqual(
    syllabify('𐑑𐑫𐑼'),
    ['𐑑𐑫𐑼'],
    "tour: 𐑑𐑫𐑼 (single syllable)"
  );

  assertEqual(
    syllabify('𐑥𐑩𐑗𐑫𐑼𐑦𐑙'),
    ['𐑥𐑩', '𐑗𐑫𐑼', '𐑦𐑙'],
    "maturing: 𐑥𐑩𐑗𐑫𐑼𐑦𐑙 → 𐑥𐑩-𐑗𐑫𐑼-𐑦𐑙 (3 syllables)"
  );

  // ========================================================================
  // R-COLORED VOWEL TESTS
  // ========================================================================
  console.log(`\n${BOLD}R-Colored Vowel Tests${RESET}`);

  assertEqual(
    syllabify('𐑚𐑧𐑑𐑼'),
    ['𐑚𐑧', '𐑑𐑼'],
    "better: 𐑚𐑧𐑑𐑼 → 𐑚𐑧-𐑑𐑼 (𐑼 ends syllable)"
  );

  assertEqual(
    syllabify('𐑖𐑻𐑑𐑢𐑱𐑕𐑑'),
    ['𐑖𐑻𐑑', '𐑢𐑱𐑕𐑑'],
    "shirtwaist: 𐑖𐑻𐑑𐑢𐑱𐑕𐑑 → 𐑖𐑻𐑑-𐑢𐑱𐑕𐑑 (keep 𐑑 with 𐑻)"
  );

  assertEqual(
    syllabify('𐑳𐑯𐑛𐑼'),
    ['𐑳𐑯', '𐑛𐑼'],
    "under: 𐑳𐑯𐑛𐑼 → 𐑳𐑯-𐑛𐑼"
  );

  // ========================================================================
  // MULTI-SYLLABLE TESTS
  // ========================================================================
  console.log(`\n${BOLD}Multi-Syllable Tests${RESET}`);

  assertEqual(
    syllabify('𐑦𐑯𐑕𐑑𐑩𐑯𐑕𐑩𐑟'),
    ['𐑦𐑯', '𐑕𐑑𐑩𐑯', '𐑕𐑩𐑟'],
    "instances: 𐑦𐑯𐑕𐑑𐑩𐑯𐑕𐑩𐑟 → 𐑦𐑯-𐑕𐑑𐑩𐑯-𐑕𐑩𐑟"
  );

  assertEqual(
    syllabify('𐑨𐑚𐑩𐑒𐑩𐑕'),
    ['𐑨', '𐑚𐑩', '𐑒𐑩𐑕'],
    "abacus: 𐑨𐑚𐑩𐑒𐑩𐑕 → 𐑨-𐑚𐑩-𐑒𐑩𐑕"
  );

  // ========================================================================
  // EDGE CASES
  // ========================================================================
  console.log(`\n${BOLD}Edge Cases${RESET}`);

  assertEqual(
    syllabify('𐑒𐑨𐑑'),
    ['𐑒𐑨𐑑'],
    "cat: 𐑒𐑨𐑑 (single syllable, no break)"
  );

  assertEqual(
    syllabify('𐑲'),
    ['𐑲'],
    "I: 𐑲 (single vowel)"
  );

  assertEqual(
    syllabify('𐑩𐑚𐑩𐑑'),
    ['𐑩', '𐑚𐑩𐑑'],
    "about: 𐑩𐑚𐑩𐑑 → 𐑩-𐑚𐑩𐑑"
  );

  // ========================================================================
  // INTEGRATION TESTS (insertShyBreaks)
  // ========================================================================
  console.log(`\n${BOLD}Integration Tests (insertShyBreaks)${RESET}`);

  const input1 = '𐑕𐑲𐑤𐑩𐑯𐑑';
  const output1 = insertShyBreaks(input1);
  assertEqual(
    output1,
    '𐑕𐑲\u00AD𐑤𐑩𐑯𐑑',
    "insertShyBreaks: silent"
  );

  const input2 = '𐑞 𐑒𐑨𐑑 𐑕𐑨𐑑 𐑪𐑯 𐑞 𐑥𐑨𐑑';
  const output2 = insertShyBreaks(input2);
  assertEqual(
    output2,
    '𐑞 𐑒𐑨𐑑 𐑕𐑨𐑑 𐑪𐑯 𐑞 𐑥𐑨𐑑',
    "Monosyllables should not be hyphenated"
  );

  const input3 = '𐑨𐑚𐑩𐑒𐑩𐑕 𐑯𐑱𐑑𐑩𐑯';
  const output3 = insertShyBreaks(input3);
  assertEqual(
    output3,
    '𐑨\u00AD𐑚𐑩\u00AD𐑒𐑩𐑕 𐑯𐑱\u00AD𐑑𐑩𐑯',
    "Multiple words"
  );

  // Test re-hyphenation (stripping existing soft hyphens)
  const alreadyHyphenated = '𐑥𐑰\u00AD𐑑𐑦\u00AD𐑙 𐑕𐑦\u00AD𐑕\u00AD𐑑𐑩𐑥';
  const rehyphenated = insertShyBreaks(alreadyHyphenated);
  assertEqual(
    rehyphenated,
    '𐑥𐑰\u00AD𐑑𐑦𐑙 𐑕𐑦\u00AD𐑕𐑑𐑩𐑥',
    "Re-hyphenation strips old soft hyphens first"
  );

  // ========================================================================
  // SUMMARY
  // ========================================================================
  console.log(`\n${'='.repeat(70)}`);
  console.log(`${BOLD}Test Summary${RESET}`);
  console.log(`${'='.repeat(70)}`);
  console.log(`${GREEN}Passed: ${passed}${RESET}`);
  console.log(`${RED}Failed: ${failed}${RESET}`);
  console.log(`Total:  ${passed + failed}`);

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
