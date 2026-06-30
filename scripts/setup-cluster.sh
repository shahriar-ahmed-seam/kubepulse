#!/bin/bash

# KUBE-CORE Setup Script
# This script sets up the complete Kubernetes cluster and demo workloads

set -e

echo "════════════════════════════════════════════════════════"
echo "  KUBE-CORE: Neural Orchestrator Setup"
echo "════════════════════════════════════════════════════════"
echo ""

# Colors for output
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if kind is installed
if ! command -v kind &> /dev/null; then
    echo -e "${RED}[ERROR]${NC} 'kind' not found. Please install it first:"
    echo "  https://kind.sigs.k8s.io/docs/user/quick-start/#installation"
    exit 1
fi

# Check if kubectl is installed
if ! command -v kubectl &> /dev/null; then
    echo -e "${RED}[ERROR]${NC} 'kubectl' not found. Please install it first:"
    echo "  https://kubernetes.io/docs/tasks/tools/"
    exit 1
fi

# Create the cluster
echo -e "${CYAN}[1/4]${NC} Creating Kind cluster 'cyber-core'..."
if kind get clusters | grep -q "^cyber-core$"; then
    echo -e "${YELLOW}[INFO]${NC} Cluster 'cyber-core' already exists. Skipping creation."
else
    kind create cluster --name cyber-core --config - <<EOF
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
- role: control-plane
- role: worker
- role: worker
EOF
    echo -e "${GREEN}[SUCCESS]${NC} Cluster created successfully!"
fi

# Wait for cluster to be ready
echo -e "${CYAN}[2/4]${NC} Waiting for cluster to be ready..."
kubectl wait --for=condition=Ready nodes --all --timeout=120s
echo -e "${GREEN}[SUCCESS]${NC} Cluster is ready!"

# Deploy workloads
echo -e "${CYAN}[3/4]${NC} Deploying demo workloads..."
kubectl apply -f k8s/deployments.yaml
echo -e "${GREEN}[SUCCESS]${NC} Workloads deployed!"

# Wait for deployments to be ready
echo -e "${CYAN}[4/4]${NC} Waiting for pods to be ready..."
kubectl wait --for=condition=available --timeout=120s deployment/web-node
kubectl wait --for=condition=available --timeout=120s deployment/api-node
kubectl wait --for=condition=available --timeout=120s deployment/data-node

echo ""
echo -e "${GREEN}════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  Setup Complete! Neural Network Online.${NC}"
echo -e "${GREEN}════════════════════════════════════════════════════════${NC}"
echo ""
echo "Cluster Status:"
kubectl get nodes
echo ""
echo "Deployed Pods:"
kubectl get pods
echo ""
echo -e "${CYAN}Next Steps:${NC}"
echo "1. Start the backend: cd backend && python main.py"
echo "2. Start the frontend: cd frontend && npm run dev"
echo "3. Open http://localhost:3000 in your browser"
echo ""
echo -e "${YELLOW}Tip:${NC} To delete the cluster: kind delete cluster --name cyber-core"
