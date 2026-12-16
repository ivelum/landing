#!/usr/bin/env bash
# Installs Hugo for Linux into <target-dir>/hugo.
# Usage: install-hugo.sh <target-dir>
set -euo pipefail

version='0.172.3'
target_dir="$1"

case "$(uname -m)" in
  x86_64)
    arch='amd64'
    sha256='ef3410838b4e45d9ed2daeb8d0bfb788c5bd1f8a0ea5d7c83408c711a2447846'
    ;;
  aarch64)
    arch='arm64'
    sha256='4ac34afda266e0d17f08444868996139d5147fd32980442ddebe1e5a4831dad6'
    ;;
  *)
    echo "Unsupported architecture: $(uname -m)" >&2
    exit 1
    ;;
esac

archive="$(mktemp)"
trap 'rm -f "$archive"' EXIT
curl --fail --silent --show-error --location \
  "https://github.com/gohugoio/hugo/releases/download/v${version}/hugo_withdeploy_${version}_linux-${arch}.tar.gz" \
  --output "$archive"
echo "${sha256}  ${archive}" | sha256sum --check
tar -xzf "$archive" -C "$target_dir" hugo
"$target_dir/hugo" version
