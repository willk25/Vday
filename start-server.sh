#!/bin/bash
# Simple script to start a local server for the Valentine's Day puzzle game

echo "💕 Starting Valentine's Day Puzzle Game Server..."
echo ""
echo "Server will be available at: http://localhost:8000"
echo "Press Ctrl+C to stop the server"
echo ""

cd "$(dirname "$0")"
python3 -m http.server 8000
