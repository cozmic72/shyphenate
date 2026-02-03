# Shyphenate WordPress Plugin

Automatically hyphenates Shavian text on your WordPress site using soft hyphens (U+00AD) for better line breaking.

## Features

- Automatically processes all front-end pages and posts
- **NEW**: Also hyphenates content in the block editor preview (Gutenberg)
- Uses stress-aware syllabification for accurate Shavian hyphenation
- Inserts soft hyphens that only appear when line breaking is needed
- Includes typographic filtering to avoid breaking very short words
- Zero configuration required

## Installation

### Method 1: Direct Upload to WordPress

1. Build the plugin:
   ```bash
   cd shyphenate-plugin
   ./build.sh
   ```

2. In WordPress admin:
   - Go to Plugins > Add New > Upload Plugin
   - Choose `build/shyphenate.zip`
   - Click "Install Now" and then "Activate"

### Method 2: Manual Installation

1. Build the plugin:
   ```bash
   cd shyphenate-plugin
   ./build.sh
   ```

2. Copy the build directory to your WordPress installation:
   ```bash
   cp -r build/shyphenate /path/to/wordpress/wp-content/plugins/
   ```

3. In WordPress admin:
   - Go to Plugins
   - Find "Shyphenate" and click "Activate"

## Usage

Once activated, the plugin automatically hyphenates all Shavian text on your site. No configuration needed!

The hyphenation runs in two places:
- **Front-end**: All published content is hyphenated for visitors
- **Block editor**: Preview mode shows hyphenation as you edit (stored content remains unhyphenated)

## How It Works

The plugin:
1. Loads the `shyphenate.js` library on all front-end pages
2. Runs syllabification on page load
3. Inserts soft hyphens (U+00AD) at syllable boundaries
4. Browsers automatically use these hyphens for line breaking when needed

## Development

The plugin uses the shared `shyphenate` library from the parent project. To update:

1. Make changes to `../shyphenate/shyphenate.js`
2. Rebuild the plugin with `./build.sh`
3. Reinstall/update the plugin in WordPress

## Technical Details

- **Algorithm**: Stress-aware syllabification with typographic filtering
- **Character**: Soft hyphen (U+00AD / &shy;)
- **Target**: Shavian Unicode range U+10450–U+1047F
- **Editor integration**: Debounced updates (500ms delay) to avoid excessive re-processing
- **Cursor handling**: Attempts to preserve cursor position during editor hyphenation
- **Performance**: Fast enough for typical web pages and real-time editing

## Notes

- The editor hyphenation is **preview-only** - soft hyphens are not saved to the database
- This allows you to see how text will break without cluttering your stored content
- The front-end always re-hyphenates on page load, ensuring consistency
- Console logging helps debug if hyphenation isn't working (check browser DevTools)
