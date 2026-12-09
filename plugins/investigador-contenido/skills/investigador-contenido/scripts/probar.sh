#!/usr/bin/env bash
# Atajo para quien ya lo usaba así. Las pruebas viven en probar.py, que corre igual en Mac y en Windows.
cd "$(dirname "$0")"
exec python3 probar.py "$@"
