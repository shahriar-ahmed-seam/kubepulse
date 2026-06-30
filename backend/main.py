"""
KubePulse — Backend Neural Link
FastAPI service that bridges a live Kubernetes cluster, chaos injection and
AI-assisted log analysis to the KubePulse console.
"""
from dotenv import load_dotenv
load_dotenv()
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from kubernetes import client, config
from kubernetes.client.rest import ApiException
from datetime import datetime, timezone
import google.generativeai as genai
import os
from typing import List, Dict
from pydantic import BaseModel

app = FastAPI(title="KubePulse API", version="2.0.0")

# CORS Configuration - Allow frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Kubernetes client
try:
    # Try in-cluster config first, then fall back to kubeconfig
    try:
        config.load_incluster_config()
    except:
        config.load_kube_config()
    
    v1 = client.CoreV1Api()
    apps_v1 = client.AppsV1Api()
except Exception as e:
    print(f"⚠️ Warning: Could not load Kubernetes config: {e}")
    v1 = None
    apps_v1 = None

# Initialize Gemini AI
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel('gemini-flash-lite-latest')
else:
    model = None
    print("⚠️ Warning: GEMINI_API_KEY not set. AI analysis will be disabled.")


class PodStatus(BaseModel):
    name: str
    status: str
    phase: str
    ready: str
    restarts: int
    age: str
    node: str
    ip: str
    namespace: str


class ChaosResponse(BaseModel):
    success: bool
    message: str
    pod_name: str


class AnalysisResponse(BaseModel):
    pod_name: str
    analysis: str
    logs_preview: str


def calculate_age(creation_timestamp) -> str:
    """Calculate the age of a pod in human-readable format"""
    if not creation_timestamp:
        return "Unknown"
    
    # Make creation_timestamp offset-aware if it's naive
    if creation_timestamp.tzinfo is None:
        creation_timestamp = creation_timestamp.replace(tzinfo=timezone.utc)
    
    now = datetime.now(timezone.utc)
    delta = now - creation_timestamp
    
    days = delta.days
    hours = delta.seconds // 3600
    minutes = (delta.seconds % 3600) // 60
    seconds = delta.seconds % 60
    
    if days > 0:
        return f"{days}d{hours}h"
    elif hours > 0:
        return f"{hours}h{minutes}m"
    elif minutes > 0:
        return f"{minutes}m{seconds}s"
    else:
        return f"{seconds}s"


@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "online",
        "service": "KubePulse API",
        "version": "2.0.0",
        "kubernetes": "connected" if v1 else "disconnected",
        "ai": "enabled" if model else "disabled"
    }


@app.get("/status", response_model=List[PodStatus])
async def get_cluster_status():
    """
    Query the Kubernetes API to get all pods across all namespaces
    Returns: List of pods with their current status
    """
    if not v1:
        raise HTTPException(status_code=503, detail="Kubernetes client not initialized")
    
    try:
        # Get all pods across all namespaces
        pods = v1.list_pod_for_all_namespaces(watch=False)
        
        pod_list = []
        for pod in pods.items:
            # Determine pod phase and status
            phase = pod.status.phase
            
            # Count ready containers
            ready_count = 0
            total_count = len(pod.status.container_statuses) if pod.status.container_statuses else 0
            restarts = 0
            
            if pod.status.container_statuses:
                for container in pod.status.container_statuses:
                    if container.ready:
                        ready_count += 1
                    restarts += container.restart_count
            
            ready_status = f"{ready_count}/{total_count}"
            
            # Determine overall status
            if phase == "Running" and ready_count == total_count and total_count > 0:
                status = "Running"
            elif phase == "Pending":
                status = "Pending"
            elif phase == "Failed":
                status = "Failed"
            elif phase == "Succeeded":
                status = "Succeeded"
            elif phase == "Unknown":
                status = "Unknown"
            else:
                status = "Terminating" if pod.metadata.deletion_timestamp else phase
            
            pod_list.append(PodStatus(
                name=pod.metadata.name,
                status=status,
                phase=phase,
                ready=ready_status,
                restarts=restarts,
                age=calculate_age(pod.metadata.creation_timestamp),
                node=pod.spec.node_name or "Unknown",
                ip=pod.status.pod_ip or "None",
                namespace=pod.metadata.namespace
            ))
        
        return pod_list
    
    except ApiException as e:
        raise HTTPException(status_code=e.status, detail=f"Kubernetes API error: {e.reason}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal error: {str(e)}")


@app.post("/chaos/{pod_name}", response_model=ChaosResponse)
async def inject_chaos(pod_name: str, namespace: str = "default"):
    """
    Delete a specific pod to simulate a crash
    Kubernetes will automatically recreate it based on the deployment spec
    """
    if not v1:
        raise HTTPException(status_code=503, detail="Kubernetes client not initialized")
    
    try:
        # Delete the pod with grace period of 0 for immediate termination
        v1.delete_namespaced_pod(
            name=pod_name,
            namespace=namespace,
            grace_period_seconds=0
        )
        
        return ChaosResponse(
            success=True,
            message=f"Pod {pod_name} terminated. Kubernetes orchestration initiated...",
            pod_name=pod_name
        )
    
    except ApiException as e:
        if e.status == 404:
            raise HTTPException(status_code=404, detail=f"Pod {pod_name} not found in namespace {namespace}")
        raise HTTPException(status_code=e.status, detail=f"Kubernetes API error: {e.reason}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal error: {str(e)}")


@app.get("/analyze/{pod_name}", response_model=AnalysisResponse)
async def analyze_pod(pod_name: str, namespace: str = "default"):
    """
    Retrieve pod logs and use Gemini AI to analyze them
    Returns a human-readable summary of the pod's "digital soul"
    """
    if not v1:
        raise HTTPException(status_code=503, detail="Kubernetes client not initialized")
    
    try:
        # Get pod logs
        try:
            logs = v1.read_namespaced_pod_log(
                name=pod_name,
                namespace=namespace,
                tail_lines=100  # Last 100 lines
            )
        except ApiException as e:
            if e.status == 404:
                raise HTTPException(status_code=404, detail=f"Pod {pod_name} not found")
            logs = f"Unable to retrieve logs: {e.reason}"
        
        # Get pod details
        try:
            pod = v1.read_namespaced_pod(name=pod_name, namespace=namespace)
            pod_status = pod.status.phase
            pod_conditions = pod.status.conditions or []
        except:
            pod_status = "Unknown"
            pod_conditions = []
        
        logs_preview = logs[:500] if logs else "No logs available"
        
        # Use Gemini AI to analyze if available
        if model and logs:
            prompt = f"""You are an AI assistant analyzing a Kubernetes pod in a cyberpunk-themed DevOps dashboard called KUBE-CORE.

Pod Name: {pod_name}
Namespace: {namespace}
Status: {pod_status}

Recent Logs:
{logs[:2000]}

Provide a brief, dramatic analysis (2-3 sentences) in a cyberpunk style about the pod's status and health. 
If there are errors, explain what went wrong. If it's healthy, celebrate its digital vitality.
Use terms like "neural patterns", "system integrity", "digital soul", "data streams" to match the theme."""
            
            try:
                response = model.generate_content(prompt)
                analysis = response.text
            except Exception as e:
                analysis = f"⚠️ AI Analysis unavailable: {str(e)}"
        else:
            # Fallback analysis without AI
            if not logs:
                analysis = "🔴 The digital void returns no signal. This pod exists in a state of quantum uncertainty."
            elif "error" in logs.lower() or "failed" in logs.lower():
                analysis = "⚠️ Neural pathways disrupted. Error signatures detected in the data stream. Manual intervention may be required."
            else:
                analysis = "✅ Digital soul resonating at optimal frequency. All neural pathways operational."
        
        return AnalysisResponse(
            pod_name=pod_name,
            analysis=analysis,
            logs_preview=logs_preview
        )
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal error: {str(e)}")


@app.get("/deployments")
async def get_deployments():
    """Get all deployments across all namespaces"""
    if not apps_v1:
        raise HTTPException(status_code=503, detail="Kubernetes client not initialized")
    
    try:
        deployments = apps_v1.list_deployment_for_all_namespaces(watch=False)
        
        deployment_list = []
        for dep in deployments.items:
            deployment_list.append({
                "name": dep.metadata.name,
                "namespace": dep.metadata.namespace,
                "replicas": dep.spec.replicas,
                "ready_replicas": dep.status.ready_replicas or 0,
                "available_replicas": dep.status.available_replicas or 0,
                "age": calculate_age(dep.metadata.creation_timestamp)
            })
        
        return deployment_list
    
    except ApiException as e:
        raise HTTPException(status_code=e.status, detail=f"Kubernetes API error: {e.reason}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal error: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
