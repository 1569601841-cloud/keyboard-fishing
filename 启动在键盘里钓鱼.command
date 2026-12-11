#!/bin/bash
cd "$(dirname "$0")"
PORT=8786
if ! lsof -i :$PORT >/dev/null 2>&1; then
  node server.js &
  sleep 1
fi
open "http://127.0.0.1:$PORT"
wait
