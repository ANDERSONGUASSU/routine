#!/bin/bash
# Check that all source files are <=100 lines
# Exclude node_modules, dist, build, etc.
find src -name "*.ts" -o -name "*.tsx" -o -name "*.tsx" -o -name "*.js" -o -name "*.js" | \
  xargs wc -l | \
  awk '$1 > 100 {print $0}' | \
  wc -l