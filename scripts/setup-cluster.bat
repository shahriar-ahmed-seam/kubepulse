@echo off
REM KUBE-CORE Setup Script for Windows
REM This script sets up the complete Kubernetes cluster and demo workloads

echo ================================================================
echo   KUBE-CORE: Neural Orchestrator Setup
echo ================================================================
echo.

REM Check if kind is installed
where kind >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] 'kind' not found. Please install it first:
    echo   https://kind.sigs.k8s.io/docs/user/quick-start/#installation
    exit /b 1
)

REM Check if kubectl is installed
where kubectl >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] 'kubectl' not found. Please install it first:
    echo   https://kubernetes.io/docs/tasks/tools/
    exit /b 1
)

REM Create the cluster
echo [1/4] Creating Kind cluster 'cyber-core'...
kind get clusters | findstr /C:"cyber-core" >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [INFO] Cluster 'cyber-core' already exists. Skipping creation.
) else (
    kind create cluster --name cyber-core
    echo [SUCCESS] Cluster created successfully!
)

REM Wait for cluster to be ready
echo [2/4] Waiting for cluster to be ready...
kubectl wait --for=condition=Ready nodes --all --timeout=120s
echo [SUCCESS] Cluster is ready!

REM Deploy workloads
echo [3/4] Deploying demo workloads...
kubectl apply -f k8s/deployments.yaml
echo [SUCCESS] Workloads deployed!

REM Wait for deployments to be ready
echo [4/4] Waiting for pods to be ready...
kubectl wait --for=condition=available --timeout=120s deployment/web-node
kubectl wait --for=condition=available --timeout=120s deployment/api-node
kubectl wait --for=condition=available --timeout=120s deployment/data-node

echo.
echo ================================================================
echo   Setup Complete! Neural Network Online.
echo ================================================================
echo.
echo Cluster Status:
kubectl get nodes
echo.
echo Deployed Pods:
kubectl get pods
echo.
echo Next Steps:
echo 1. Start the backend: cd backend ^&^& python main.py
echo 2. Start the frontend: cd frontend ^&^& npm run dev
echo 3. Open http://localhost:3000 in your browser
echo.
echo Tip: To delete the cluster: kind delete cluster --name cyber-core
