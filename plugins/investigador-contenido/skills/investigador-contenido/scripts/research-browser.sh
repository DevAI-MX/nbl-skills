#!/usr/bin/env bash
# Atajo para quien ya lo usaba así. El navegador de investigación vive en research-browser.mjs (Mac, Windows y Linux).
exec node "$(dirname "$0")/research-browser.mjs" "$@"
