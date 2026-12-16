#!/usr/bin/env bash
# Installs Dart Sass for Linux into <target-dir>/dart-sass.
# Usage: install-dart-sass.sh <target-dir>
set -euo pipefail

version='1.109.0'
target_dir="$1"

case "$(uname -m)" in
  x86_64)
    arch='x64'
    sha256='0dfa237edc701f59aaaf2799a649ae7cf8f216b05b15fd52dc980fd2ab2910e8'
    ;;
  aarch64)
    arch='arm64'
    sha256='be80b70da23755f7cdacd5bbe9f329f43f7cffa9783196ac537d90f19bda8ba0'
    ;;
  *)
    echo "Unsupported architecture: $(uname -m)" >&2
    exit 1
    ;;
esac

archive="$(mktemp)"
trap 'rm -f "$archive"' EXIT
curl --fail --silent --show-error --location \
  "https://github.com/sass/dart-sass/releases/download/${version}/dart-sass-${version}-linux-${arch}.tar.gz" \
  --output "$archive"
echo "${sha256}  ${archive}" | sha256sum --check
tar -xzf "$archive" -C "$target_dir"
"$target_dir/dart-sass/sass" --version
