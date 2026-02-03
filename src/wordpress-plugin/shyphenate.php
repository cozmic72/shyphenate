<?php
/**
 * Plugin Name: Shyphenate
 * Plugin URI: https://github.com/yourusername/shave
 * Description: Automatically hyphenates Shavian text on your WordPress site using soft hyphens for better line breaking.
 * Version: 1.0.2
 * Author: Jonathan Ross
 * License: GPL v2 or later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 */

// Exit if accessed directly
if (!defined('ABSPATH')) {
    exit;
}

/**
 * Enqueue the Shavian hyphenation script on front-end
 */
function shavian_hyphenation_enqueue_scripts() {
    // Enqueue the hyphenation library
    wp_enqueue_script(
        'shavian-hyphenate',
        plugin_dir_url(__FILE__) . 'shyphenate.js',
        array(),
        '1.0.2',
        true  // Load in footer
    );

    // Add inline script to run hyphenation on page load
    wp_add_inline_script('shavian-hyphenate', "
        document.addEventListener('DOMContentLoaded', function() {
            document.body.innerHTML = insertShyBreaks(document.body.innerHTML);
        });
    ");
}
add_action('wp_enqueue_scripts', 'shavian_hyphenation_enqueue_scripts');

/**
 * Enqueue the Shavian hyphenation script in the block editor
 */
function shavian_hyphenation_editor_assets() {
    // Enqueue the hyphenation library
    wp_enqueue_script(
        'shavian-hyphenate-editor',
        plugin_dir_url(__FILE__) . 'shyphenate.js',
        array('wp-blocks', 'wp-element', 'wp-data'),
        '1.0.2',
        true
    );

    // Add editor-specific script to hyphenate block previews
    // Uses a more targeted approach to avoid breaking WordPress state
    wp_add_inline_script('shavian-hyphenate-editor', "
        (function() {
            var debounceTimer;

            // Process individual text nodes without touching the DOM structure
            function hyphenateTextNode(node) {
                if (node.nodeType === Node.TEXT_NODE && node.textContent) {
                    var original = node.textContent;
                    var hyphenated = insertShyBreaks(original);
                    if (hyphenated !== original) {
                        node.textContent = hyphenated;
                        return true;
                    }
                }
                return false;
            }

            // Walk the DOM tree and hyphenate text nodes
            function walkAndHyphenate(node, depth) {
                if (!node) return false;

                depth = depth || 0;
                if (depth > 50) return false; // Safety limit

                var changed = false;

                if (node.nodeType === Node.TEXT_NODE) {
                    if (node.textContent.trim().length > 0) {
                        changed = hyphenateTextNode(node);
                    }
                } else if (node.nodeType === Node.ELEMENT_NODE) {
                    // Skip script and style elements
                    var tagName = node.tagName.toLowerCase();
                    if (tagName === 'script' || tagName === 'style') {
                        return false;
                    }

                    // Process child nodes
                    var children = Array.from(node.childNodes);
                    for (var i = 0; i < children.length; i++) {
                        if (walkAndHyphenate(children[i], depth + 1)) {
                            changed = true;
                        }
                    }
                }

                return changed;
            }

            // Debounced hyphenation function
            function hyphenateEditor() {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(function() {
                    try {
                        var editor = null;

                        // Check if editor is in an iframe (Gutenberg canvas mode)
                        var iframe = document.querySelector('iframe[name=\"editor-canvas\"]');
                        if (iframe && iframe.contentDocument) {
                            editor = iframe.contentDocument.body;
                        }

                        // Fallback to direct editor (older WordPress or non-iframe mode)
                        if (!editor) {
                            editor = document.querySelector('.editor-styles-wrapper');
                        }
                        if (!editor) {
                            editor = document.querySelector('.edit-post-visual-editor');
                        }

                        if (editor) {
                            walkAndHyphenate(editor);
                        }
                    } catch (e) {
                        // Silently fail - editor might not be ready yet
                    }
                }, 1000); // Wait 1s after last change
            }

            // Wait for WordPress to be ready
            if (window.wp && window.wp.data) {
                wp.domReady(function() {
                    // Initial hyphenation
                    setTimeout(hyphenateEditor, 1500);

                    // Subscribe to data store changes (block updates)
                    wp.data.subscribe(function() {
                        hyphenateEditor();
                    });
                });
            }
        })();
    ");
}
add_action('enqueue_block_editor_assets', 'shavian_hyphenation_editor_assets');
