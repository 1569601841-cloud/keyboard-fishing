#!/bin/bash
cd "$(dirname "$0")"
PORT=8786
OLD_PID=$(lsof -ti :$PORT 2>/dev/null)
if [ -n "$OLD_PID" ]; then
  kill -9 $OLD_PID 2>/dev/null
  sleep 0.5
fi
node server.js &
sleep 0.8
open "http://127.0.0.1:$PORT"
wait
