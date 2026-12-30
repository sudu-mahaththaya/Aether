#!/usr/bin/env bash
set -euo pipefail
REPO="sudu-mahaththaya/Aether"
ASSET="Obsidian_0.1.0_amd64.deb"
TMP="/tmp/aether.deb"
URL="https://github.com/${REPO}/releases/latest/download/${ASSET}"
echo "Downloading Aether..."
curl -fsSL "$URL" -o "$TMP"
echo "Installing (may ask for password)..."
sudo dpkg -i "$TMP"
echo "Done. Open Aether from your app menu."
