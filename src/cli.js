#!/usr/bin/env node
/**
 * Shavian Hyphenation CLI
 * Version: {{VERSION}}
 *
 * Inserts soft hyphens (U+00AD) at syllable boundaries in Shavian text
 */

const fs = require('fs');
const { insertShyBreaks } = require('./shyphenate.js');

const USAGE = `
Usage: shyphenate [OPTIONS] [FILE...]

Inserts soft hyphens at syllable boundaries in Shavian text.
Reads from stdin if no files are provided.

Options:
  --min-length N    Minimum word length to hyphenate (default: 5)
  --help, -h        Show this help message
  --version, -v     Show version information

Examples:
  echo "𐑥𐑰𐑑𐑦𐑙" | shyphenate
  shyphenate file.txt
  shyphenate --min-length 6 file1.txt file2.txt
`;

function showVersion() {
  console.log('shyphenate {{VERSION}}');
  process.exit(0);
}

function showHelp() {
  console.log(USAGE.trim());
  process.exit(0);
}

function main() {
  const args = process.argv.slice(2);
  const files = [];
  let minLength = 5;

  // Parse arguments
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg === '--help' || arg === '-h') {
      showHelp();
    } else if (arg === '--version' || arg === '-v') {
      showVersion();
    } else if (arg === '--min-length') {
      i++;
      if (i >= args.length) {
        console.error('Error: --min-length requires an argument');
        process.exit(1);
      }
      minLength = parseInt(args[i], 10);
      if (isNaN(minLength) || minLength < 1) {
        console.error('Error: --min-length must be a positive integer');
        process.exit(1);
      }
    } else if (arg.startsWith('-')) {
      console.error(`Error: Unknown option: ${arg}`);
      showHelp();
    } else {
      files.push(arg);
    }
  }

  const options = { minLength };

  // Process files or stdin
  if (files.length === 0) {
    // Read from stdin
    let input = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', chunk => input += chunk);
    process.stdin.on('end', () => {
      const output = insertShyBreaks(input, options);
      process.stdout.write(output);
    });
  } else {
    // Process files
    for (const file of files) {
      try {
        const input = fs.readFileSync(file, 'utf8');
        const output = insertShyBreaks(input, options);
        process.stdout.write(output);
      } catch (err) {
        console.error(`Error reading ${file}: ${err.message}`);
        process.exit(1);
      }
    }
  }
}

main();
