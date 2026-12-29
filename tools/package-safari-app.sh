#!/bin/sh
# Wraps the web extension in an Xcode project with macOS and iOS apps.
# Needs the full Xcode app. Change BUNDLE_ID to one you own before distributing.
set -e
cd "$(dirname "$0")/.."
BUNDLE_ID="${BUNDLE_ID:-com.example.neon-harbor}"
TOOL=safari-web-extension-packager
xcrun --find "$TOOL" >/dev/null 2>&1 || TOOL=safari-web-extension-converter
xcrun "$TOOL" safari --project-location xcode --app-name "Neon Harbor" --bundle-identifier "$BUNDLE_ID" --copy-resources
