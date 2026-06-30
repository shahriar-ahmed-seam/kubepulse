# KubePulse — Command Cheat Sheet

Quick reference for the commands you'll use when running KubePulse against a live Kubernetes cluster.

---

## 🚀 Initial Setup

### Install Prerequisites (Windows)

```powershell
# Install Chocolatey (if not installed)
Set-ExecutionPolicy Bypass -Scope Process -Force
[System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072
iex ((New-Object System.Net.WebClient).DownloadString('https://chocolatey.org/install.ps1'))

# Install tools
choco install kind -y
choco install kubernetes-cli -y
choco install docker-desktop -y

# Verify installations
kind --version
kubectl version --client
docker --version
python --version
node --version
npm --version
```

---

## 🔧 Cluster Management

### Create Cluster
```powershell
# Using the provided script
.\scripts\setup-cluster.bat

# Manual creation
kind create cluster --name kubepulse

# With multiple nodes
kind create cluster --name kubepulse --config - <<EOF
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
- role: control-plane
- role: worker
- role: worker
EOF
```

### Cluster Info
```powershell
# List clusters
kind get clusters

# Cluster information
kubectl cluster-info

# Node status
kubectl get nodes

# All resources
kubectl get all
```

### Delete Cluster
```powershell
kind delete cluster --name kubepulse
```

---

## 🎯 Pod Management

### View Pods
```powershell
# All pods in default namespace
kubectl get pods

# All pods in all namespaces
kubectl get pods -A

# Watch pods in real-time
kubectl get pods -w

# Detailed pod info
kubectl describe pod <pod-name>

# Pod logs
kubectl logs <pod-name>

# Follow logs
kubectl logs -f <pod-name>
```

### Deploy Applications
```powershell
# Deploy from YAML
kubectl apply -f k8s\deployments.yaml

# Check deployment status
kubectl get deployments

# Check deployment details
kubectl describe deployment <deployment-name>
```

### Chaos Engineering
```powershell
# Delete a specific pod (via KubePulse UI or CLI)
kubectl delete pod <pod-name>

# Delete all pods of a deployment
kubectl delete pod -l app=web-gateway

# Delete pod immediately (no grace period)
kubectl delete pod <pod-name> --grace-period=0 --force

# Delete a deployment
kubectl delete deployment <deployment-name>
```

### Scale Deployments
```powershell
# Scale up
kubectl scale deployment web-gateway --replicas=6

# Scale down
kubectl scale deployment web-gateway --replicas=2

# Scale to zero (stop all pods)
kubectl scale deployment web-gateway --replicas=0
```

---

## 🐍 Backend Commands

### Setup
```powershell
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
.\venv\Scripts\activate

# Activate (Linux/Mac)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
copy .env.example .env
notepad .env  # Add GEMINI_API_KEY
```

### Run Backend
```powershell
# Development mode
python main.py

# With auto-reload
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Production mode
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

### Test Endpoints
```powershell
# Health check
curl http://localhost:8000

# Get pod status
curl http://localhost:8000/status

# Kill a pod
curl -X POST http://localhost:8000/chaos/web-gateway-abc123

# Analyze a pod
curl http://localhost:8000/analyze/web-gateway-abc123

# Using PowerShell
Invoke-RestMethod -Uri http://localhost:8000/status
```

---

## ⚛️ Frontend Commands

### Setup
```powershell
cd frontend

# Install dependencies
npm install

# Configure environment
copy .env.example .env
```

### Run Frontend
```powershell
# Development mode
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

### Package Management
```powershell
# Install new package
npm install <package-name>

# Install as dev dependency
npm install -D <package-name>

# Update packages
npm update

# Check outdated packages
npm outdated

# Clean install
rm -rf node_modules package-lock.json
npm install
```

---

## 🐳 Docker Commands

### Build Images
```powershell
# Build backend
docker build -t KubePulse-backend ./backend

# Build frontend
docker build -t KubePulse-frontend ./frontend
```

### Run Containers
```powershell
# Run backend
docker run -p 8000:8000 --name backend KubePulse-backend

# Run frontend
docker run -p 3000:80 --name frontend KubePulse-frontend

# Run with environment variables
docker run -p 8000:8000 -e GEMINI_API_KEY=your_key KubePulse-backend
```

### Docker Compose
```powershell
# Start all services
docker-compose up

# Start in background
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild and start
docker-compose up --build
```

### Docker Cleanup
```powershell
# Remove stopped containers
docker container prune

# Remove unused images
docker image prune

# Remove everything
docker system prune -a

# Stop all containers
docker stop $(docker ps -q)

# Remove all containers
docker rm $(docker ps -a -q)
```

---

## 🔍 Debugging Commands

### Check Logs
```powershell
# Backend logs (if running as service)
Get-Content -Path backend\logs\app.log -Wait

# Frontend logs (in dev mode, check terminal)

# Kubernetes pod logs
kubectl logs <pod-name>

# Previous container logs
kubectl logs <pod-name> --previous

# All containers in a pod
kubectl logs <pod-name> --all-containers=true
```

### Port Checking
```powershell
# Check if port is in use (Windows)
netstat -ano | findstr :8000
netstat -ano | findstr :3000

# Kill process on port (Windows)
taskkill /PID <process-id> /F

# Check if services are running
curl http://localhost:8000
curl http://localhost:3000
```

### Network Debugging
```powershell
# Test backend from frontend
# In browser console:
fetch('http://localhost:8000/status').then(r => r.json()).then(console.log)

# Kubernetes network
kubectl get services
kubectl get endpoints
```

---

## 🧪 Testing Scenarios

### Test Self-Healing
```powershell
# Delete 3 pods at once
kubectl delete pod -l app=web-gateway --all

# Watch them come back
kubectl get pods -w
```

### Test Scaling
```powershell
# Scale up dramatically
kubectl scale deployment web-gateway --replicas=10
kubectl scale deployment api-node --replicas=10

# Watch in dashboard (should see many new pods)

# Scale back down
kubectl scale deployment web-gateway --replicas=3
kubectl scale deployment api-node --replicas=3
```

### Test Failure Scenarios
```powershell
# Create a crashing pod
kubectl run crasher --image=busybox --restart=Always -- sh -c "exit 1"

# Watch restart count increase
kubectl get pods -w

# Clean up
kubectl delete pod crasher
```

---

## 🛠️ Maintenance

### Update Dependencies
```powershell
# Backend
cd backend
pip install --upgrade -r requirements.txt
pip freeze > requirements.txt

# Frontend
cd frontend
npm update
npm audit fix
```

### Clean Workspace
```powershell
# Remove Python cache
Get-ChildItem -Path . -Include __pycache__,*.pyc -Recurse | Remove-Item -Force -Recurse

# Remove node_modules
Remove-Item -Path frontend\node_modules -Recurse -Force

# Remove build artifacts
Remove-Item -Path frontend\dist -Recurse -Force
```

---

## 📊 Monitoring

### Resource Usage
```powershell
# Node resources
kubectl top nodes

# Pod resources
kubectl top pods

# Docker stats
docker stats
```

### Events
```powershell
# Recent cluster events
kubectl get events --sort-by=.metadata.creationTimestamp

# Events for specific pod
kubectl describe pod <pod-name> | Select-String -Pattern "Events:" -Context 0,20
```

---

## 🎓 Useful Aliases

Add to PowerShell profile (`notepad $PROFILE`):

```powershell
# Kubernetes aliases
function k { kubectl $args }
function kgp { kubectl get pods $args }
function kgd { kubectl get deployments $args }
function kga { kubectl get all $args }
function kd { kubectl describe $args }
function kl { kubectl logs $args }
function kdel { kubectl delete $args }

# Docker aliases
function d { docker $args }
function dc { docker-compose $args }
function dps { docker ps $args }
function di { docker images $args }

# Navigation
function cdb { Set-Location "C:\Users\Seam\Desktop\L4T1\DevOps\The Kube-Pulse, Real-Time Chaos & Healing Dashboard\backend" }
function cdf { Set-Location "C:\Users\Seam\Desktop\L4T1\DevOps\The Kube-Pulse, Real-Time Chaos & Healing Dashboard\frontend" }
function cdp { Set-Location "C:\Users\Seam\Desktop\L4T1\DevOps\The Kube-Pulse, Real-Time Chaos & Healing Dashboard" }

# Quick start
function kube-start {
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cdp; cdb; .\venv\Scripts\activate; python main.py"
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cdp; cdf; npm run dev"
}
```

Reload profile: `. $PROFILE`

---

## 🆘 Emergency Commands

### Everything is broken
```powershell
# Nuclear option - start fresh
kind delete cluster --name kubepulse
.\scripts\setup-cluster.bat

# Restart backend
# Ctrl+C in backend terminal
python main.py

# Restart frontend
# Ctrl+C in frontend terminal
npm run dev
```

### Port conflicts
```powershell
# Find and kill process on port 8000
$proc = Get-NetTCPConnection -LocalPort 8000 -ErrorAction SilentlyContinue
if ($proc) { Stop-Process -Id $proc.OwningProcess -Force }

# Find and kill process on port 3000
$proc = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
if ($proc) { Stop-Process -Id $proc.OwningProcess -Force }
```

---

## 📖 Quick Reference URLs

- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Gemini API**: https://makersuite.google.com/app/apikey
- **Kind Docs**: https://kind.sigs.k8s.io/
- **Kubectl Cheat Sheet**: https://kubernetes.io/docs/reference/kubectl/cheatsheet/

---

**Pro Tip**: Keep this file open in a tab while developing! 🚀

