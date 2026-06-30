#!/bin/bash

# Cleanup script for KUBE-CORE

echo "🧹 Cleaning up KUBE-CORE..."

# Delete the kind cluster
if kind get clusters | grep -q "^cyber-core$"; then
    echo "Deleting cluster 'cyber-core'..."
    kind delete cluster --name cyber-core
    echo "✅ Cluster deleted"
else
    echo "ℹ️  No cluster found to delete"
fi

# Kill any running processes
pkill -f "python main.py" 2>/dev/null || true
pkill -f "npm run dev" 2>/dev/null || true

echo "✨ Cleanup complete!"
