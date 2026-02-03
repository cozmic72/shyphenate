// Shavian Hyphenation Library
// Inserts soft hyphens (&shy;) at syllable boundaries in Shavian text

// Shavian character categories
const CONSONANTS = new Set([
  ...'𐑐𐑑𐑒𐑓𐑔𐑕𐑖𐑗𐑘𐑙' + // voiceless
  '𐑚𐑛𐑜𐑝𐑞𐑟𐑠𐑡𐑢𐑣' + // voiced
  '𐑤𐑥𐑮𐑯'             // l, m, r, n
]);

const VOWELS = new Set([
  ...'𐑦𐑧𐑨𐑩𐑪𐑫' +       // short
  '𐑬𐑭𐑰𐑱𐑲𐑳𐑴𐑵' +   // long/diphthongs
  '𐑶𐑷𐑸𐑹𐑺𐑻𐑼𐑽𐑾𐑿' // compounds
]);

// Valid onset clusters in Shavian
const VALID_ONSETS = new Set([
  // All single consonants are valid onsets
  ...CONSONANTS,

  // Stop + liquid
  '𐑐𐑮', '𐑐𐑤', '𐑚𐑮', '𐑚𐑤',  // pr, pl, br, bl
  '𐑑𐑮', '𐑛𐑮',                  // tr, dr
  '𐑒𐑮', '𐑒𐑤', '𐑜𐑮', '𐑜𐑤',  // kr, kl, gr, gl

  // Fricative + liquid
  '𐑓𐑮', '𐑓𐑤', '𐑔𐑮', '𐑖𐑮',  // fr, fl, θr, ʃr

  // s + obstruent/nasal/liquid/glide
  '𐑕𐑐', '𐑕𐑑', '𐑕𐑒',          // sp, st, sk
  '𐑕𐑓',                        // sf (sphere)
  '𐑕𐑥', '𐑕𐑯', '𐑕𐑤', '𐑕𐑢',  // sm, sn, sl, sw

  // C + w
  '𐑑𐑢', '𐑛𐑢', '𐑒𐑢', '𐑜𐑢', '𐑣𐑢',

  // Three-consonant clusters
  '𐑕𐑐𐑮', '𐑕𐑑𐑮', '𐑕𐑒𐑮',    // spr, str, skr
  '𐑕𐑐𐑤', '𐑕𐑒𐑤', '𐑕𐑒𐑢',    // spl, skl, skw
]);

/**
 * Syllabify a Shavian word using the Maximum Onset Principle
 *
 * Algorithm:
 * Assign the maximum number of consonants to the following syllable's onset,
 * as long as they form a valid onset cluster in English/Shavian.
 *
 * @param {string} word - A single Shavian word
 * @returns {string[]} - Array of syllables
 */
function syllabify(word) {
  const chars = [...word]; // handles surrogate pairs

  // Vowel digraphs that should be treated as single units
  const VOWEL_DIGRAPHS = [
    '𐑫𐑼',  // /ʊə/ as in "poor", "tour", "maturing"
  ];

  // Find vowel ranges (syllable nuclei), treating digraphs as single units
  // Each nucleus is stored as {start, end} where end is exclusive
  const nuclei = [];
  for (let i = 0; i < chars.length; i++) {
    // Check if this starts a vowel digraph
    let isDigraph = false;
    for (const digraph of VOWEL_DIGRAPHS) {
      const digraphChars = [...digraph];
      if (i + digraphChars.length <= chars.length) {
        const slice = chars.slice(i, i + digraphChars.length).join('');
        if (slice === digraph) {
          nuclei.push({start: i, end: i + digraphChars.length});
          i += digraphChars.length - 1; // Skip the next character(s)
          isDigraph = true;
          break;
        }
      }
    }

    // If not a digraph, check for single vowel
    if (!isDigraph && VOWELS.has(chars[i])) {
      nuclei.push({start: i, end: i + 1});
    }
  }

  if (nuclei.length <= 1) return [word];

  const breaks = [];

  // R-colored vowels that typically end syllables
  const R_COLORED = new Set(['𐑼', '𐑻', '𐑺', '𐑽']);

  for (let i = 0; i < nuclei.length - 1; i++) {
    const currentNucleus = chars.slice(nuclei[i].start, nuclei[i].end).join('');
    const gapStart = nuclei[i].end;
    const gapEnd = nuclei[i + 1].start;
    const cluster = chars.slice(gapStart, gapEnd);

    // Special rule: if current vowel is r-colored, keep the first consonant with it
    // Break after the first consonant in the cluster
    // Example: shirt-waist (𐑖𐑻𐑑-𐑢𐑱𐑕𐑑) not 𐑖𐑻-𐑑𐑢𐑱𐑕𐑑
    const currentVowelIsRColored = [...currentNucleus].some(c => R_COLORED.has(c));

    let breakAt;
    if (currentVowelIsRColored && cluster.length > 0) {
      // Keep first consonant with the r-colored vowel, rest goes to next syllable
      breakAt = gapStart + 1;
    } else {
      // Maximum Onset Principle: assign maximal consonants to next syllable
      // Find the longest valid onset from the end of the cluster
      breakAt = gapStart; // default: all consonants go to next syllable

      for (let j = cluster.length; j >= 1; j--) {
        const onset = cluster.slice(cluster.length - j).join('');
        if (VALID_ONSETS.has(onset)) {
          breakAt = gapEnd - j;
          break;
        }
      }
    }

    breaks.push(breakAt);
  }

  // Build syllables from break points
  const syllables = [];
  let prev = 0;
  for (const b of breaks) {
    syllables.push(chars.slice(prev, b).join(''));
    prev = b;
  }
  syllables.push(chars.slice(prev).join(''));

  return syllables;
}

/**
 * Filter syllable breaks based on typographic quality heuristics
 * @param {string[]} syllables - Array of syllables
 * @param {string} word - Original word
 * @param {number} minLength - Minimum word length to hyphenate (default: 5)
 * @returns {number[]} - Indices where soft hyphens should be inserted
 */
function filterBreaks(syllables, word, minLength = 5) {
  if (syllables.length <= 1) return [];

  const chars = [...word];
  const wordLength = chars.length;

  // Heuristic 1: Minimum word length
  // Default 5 characters allows "meeting" (𐑥𐑰𐑑𐑦𐑙) but not "over" (𐑴𐑝𐑼)
  if (wordLength < minLength) return [];

  const breaks = [];
  let pos = 0;

  for (let i = 0; i < syllables.length - 1; i++) {
    const currentSyllable = syllables[i];
    const nextSyllable = syllables[i + 1];
    const currentLen = [...currentSyllable].length;
    const nextLen = [...nextSyllable].length;

    pos += currentLen;
    const remainingLength = wordLength - pos;

    let shouldBreak = true;

    // Heuristic 2: Minimum first syllable length (2 characters)
    // Avoid: a-bout (but allow if first syllable is vowel-only)
    if (i === 0 && currentLen < 2) {
      const isVowelOnly = [...currentSyllable].every(c => VOWELS.has(c));
      if (!isVowelOnly) {
        shouldBreak = false;
      }
    }

    // Heuristic 3: Minimum last syllable length (2 characters)
    // Avoid breaking off single character at end: meet-𐑙
    if (i === syllables.length - 2 && nextLen < 2) {
      shouldBreak = false;
    }

    // Heuristic 4: Minimum remaining length after break (2 characters)
    // Don't break if only 1 char remains
    // Allow: meet-ing (3-2 split), sys-tem (3-3 split)
    if (remainingLength < 2) {
      shouldBreak = false;
    }

    // Heuristic 5: Common short suffixes
    // Apply stricter rules to avoid awkward breaks on shorter words
    if (i === syllables.length - 2) { // Last break position
      if (nextSyllable === '𐑤𐑦') {
        // -ly suffix: only break if word is quite long (8+ chars)
        if (wordLength < 8) {
          shouldBreak = false;
        }
      } else if (nextSyllable === '𐑦𐑙' || nextSyllable === '𐑼') {
        // -ing or -er: allow if stem is 3+ chars (meet-ing, run-ning)
        // but not for very short stems (go-ing would be 2+2=4, blocked by minLength anyway)
        if (currentLen < 3) {
          shouldBreak = false;
        }
      } else if (nextSyllable === '𐑦' && nextLen === 1) {
        // Final -y (single 𐑦): avoid breaking unless word is 6+ chars
        // This prevents hap-py (4 chars) but would allow heav-y (5 chars) if minLength permits
        if (wordLength < 6) {
          shouldBreak = false;
        }
      }
    }

    if (shouldBreak) {
      breaks.push(pos);
    }
  }

  return breaks;
}

/**
 * Insert soft hyphens at syllable boundaries in Shavian text
 * Strips any existing soft hyphens first to allow re-hyphenation
 * Applies typographic heuristics to avoid breaking short words or at awkward positions
 * @param {string} text - Text containing Shavian characters
 * @param {Object} options - Hyphenation options
 * @param {number} options.minLength - Minimum word length to hyphenate (default: 5)
 * @returns {string} - Text with soft hyphens inserted
 */
function insertShyBreaks(text, options = {}) {
  const { minLength = 5 } = options;

  // First, strip any existing soft hyphens
  const cleaned = text.replace(/\u00AD/g, '');

  // Then hyphenate with filtering
  return cleaned.replace(/[\u{10450}-\u{1047F}]+/gu, word => {
    const syllables = syllabify(word);
    const breaks = filterBreaks(syllables, word, minLength);

    if (breaks.length === 0) return word;

    const chars = [...word];
    const result = [];
    let lastPos = 0;

    for (const breakPos of breaks) {
      result.push(...chars.slice(lastPos, breakPos));
      result.push('\u00AD');
      lastPos = breakPos;
    }
    result.push(...chars.slice(lastPos));

    return result.join('');
  });
}

// Export for Node.js and browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { syllabify, insertShyBreaks, CONSONANTS, VOWELS, VALID_ONSETS };
}
