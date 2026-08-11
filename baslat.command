#!/bin/bash
# Ders Programı'nı başlatır. Bu dosyaya çift tıklamanız yeterlidir.
cd "$(dirname "$0")" || exit 1
clear
exec python3 server.py
