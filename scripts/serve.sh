#!/usr/bin/env sh
# Dev helper: build-free restart of the production server on port 3123.
pnpm start -p 3123 > /dev/null 2>&1 &
sleep 4
