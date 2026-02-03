#!/bin/bash

# Package Script for SnippetVault Extension
# This script packages the extension for distribution

EXTENSION_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUTPUT_DIR="$EXTENSION_DIR/dist"
VERSION=$(grep '"version"' "$EXTENSION_DIR/manifest.json" | sed 's/.*"version": "\(.*\)".*/\1/')
ZIP_NAME="snippetvault-extension-v${VERSION}.zip"

echo "======================================"
echo "SnippetVault Extension Packager"
echo "======================================"
echo ""
echo "Extension Directory: $EXTENSION_DIR"
echo "Version: $VERSION"
echo ""

# Create output directory if it doesn't exist
mkdir -p "$OUTPUT_DIR"

# Remove old package if exists
if [ -f "$OUTPUT_DIR/$ZIP_NAME" ]; then
    echo "Removing old package..."
    rm "$OUTPUT_DIR/$ZIP_NAME"
fi

echo "Creating package..."

# Create zip file with extension files
cd "$EXTENSION_DIR"
zip -r "$OUTPUT_DIR/$ZIP_NAME" \
    manifest.json \
    popup.html \
    popup.css \
    popup.js \
    background.js \
    contentScript.js \
    config.js \
    images/ \
    README.md \
    CHANGELOG.md \
    -x "*.DS_Store" \
    -x "*.git*" \
    -x "*node_modules*" \
    -x "*.log" \
    -x "*dist*"

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Package created successfully!"
    echo ""
    echo "Output: $OUTPUT_DIR/$ZIP_NAME"
    echo "Size: $(du -h "$OUTPUT_DIR/$ZIP_NAME" | cut -f1)"
    echo ""
    echo "Next steps:"
    echo "1. Test the extension in developer mode"
    echo "2. Upload to Chrome Web Store or Firefox Add-ons"
    echo "3. Fill out the store listing with description and screenshots"
    echo ""
else
    echo ""
    echo "❌ Error creating package"
    exit 1
fi
