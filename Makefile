.PHONY: all build test clean install wordpress-plugin

# Get version from git tags
VERSION := $(shell git describe --tags --always --dirty 2>/dev/null || echo "unknown")

all: build

build: dist/shyphenate.js dist/cli.js dist/shyphenate.1

# Build core library with version interpolation
dist/shyphenate.js: src/shyphenate.js
	@mkdir -p dist
	@sed 's/{{VERSION}}/$(VERSION)/g' $< > $@
	@echo "Built $@ (version $(VERSION))"

# Build CLI with version interpolation
dist/cli.js: src/cli.js dist/shyphenate.js
	@mkdir -p dist
	@sed 's/{{VERSION}}/$(VERSION)/g' $< > $@
	@chmod +x $@
	@echo "Built $@ (version $(VERSION))"

# Build man page with version interpolation
dist/shyphenate.1: src/man/shyphenate.1
	@mkdir -p dist
	@sed 's/{{VERSION}}/$(VERSION)/g' $< > $@
	@echo "Built $@ (version $(VERSION))"

# Run tests
test: build
	@echo "Running tests..."
	@node test/test_syllabification.js

# Install CLI globally
install: dist/cli.js dist/shyphenate.1
	@echo "Installing shyphenate CLI..."
	@npm link
	@echo "Installing man page..."
	@mkdir -p /usr/local/share/man/man1
	@cp dist/shyphenate.1 /usr/local/share/man/man1/
	@echo "Installed man page to /usr/local/share/man/man1/shyphenate.1"

# Build WordPress plugin
wordpress-plugin: build
	@echo "Building WordPress plugin..."
	@mkdir -p dist/wordpress-plugin/shyphenate
	@cp dist/shyphenate.js dist/wordpress-plugin/shyphenate/
	@sed 's/{{VERSION}}/$(VERSION)/g' src/wordpress-plugin/shyphenate.php > dist/wordpress-plugin/shyphenate/shyphenate.php
	@cp src/wordpress-plugin/README.md dist/wordpress-plugin/shyphenate/
	@cd dist/wordpress-plugin && zip -q -r shyphenate.zip shyphenate/
	@echo "Created dist/wordpress-plugin/shyphenate.zip (version $(VERSION))"

# Clean build artifacts
clean:
	@rm -rf dist
	@echo "Cleaned dist/"
