#!/bin/bash
# macOS or Linux. Installs this game's only dependency into a private environment.
set -eu
cd "$(dirname "$0")"
if ! command -v python3 >/dev/null 2>&1; then
    echo "Install Python 3.10 or newer from python.org, then launch again."
    exit 1
fi
if ! python3 -c 'import sys; sys.exit(sys.version_info < (3,10))'; then
    echo "Please install Python 3.10 or newer from python.org."
    exit 1
fi
if [ ! -x .venv/bin/python ]; then
    echo "Setting up Frost Arcade..."
    python3 -m venv .venv
fi
if ! .venv/bin/python -c 'import importlib.metadata as m; assert m.version("pygame-ce") == "2.5.9"; import pygame' >/dev/null 2>&1; then
    .venv/bin/python -m pip install -r requirements.txt
fi
exec .venv/bin/python main.py
