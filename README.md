<div align="center">

# Profile App

**A full-stack app to view and edit a personal profile, built with React, Express and MongoDB.**
**It is containerized with Docker, built by a Jenkins pipeline, and deployed to a local Kubernetes cluster on Minikube.**

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![Kubernetes](https://img.shields.io/badge/Kubernetes-Minikube-326CE5?logo=kubernetes&logoColor=white)

</div>

| Layer | Technology |
|---|---|
| Frontend | React 19 (Create React App), Axios |
| Backend | Node.js 22, Express 5, official MongoDB driver |
| Database | MongoDB, Mongo Express (admin UI) |
| Containers | Two Dockerfiles, four-service Docker Compose |
| CI/CD | Jenkins: [jenkins-gsl-profileApp](https://github.com/12pavani/jenkins-gsl-profileApp) |
| Orchestration | Kubernetes, Minikube, kubectl, NGINX Ingress Controller, HPA |

## What This Project Demonstrates

- **CI/CD:** Jenkins builds images and pushes them to Docker Hub.
- **Configuration:** ConfigMaps and Secrets separate settings and credentials from backend and database Deployments.
- **Networking:** Path-based routing to the frontend and backend through a single NGINX Ingress entry point.
- **Reliability:** Persistent storage (tested by deleting the MongoDB Pod), health probes, and CPU/memory requests and limits (`Burstable` QoS).
- **Scaling:** Manual scaling, Pod self-healing and a CPU-based Horizontal Pod Autoscaler (scale-down verified).
- **Troubleshooting:** Resolved a database lock during rollout, a frontend `OOMKilled` (exit code `137`) rollout failure, probe 401 failures and a stale kubectl context.

## Architecture & CI/CD Flow

### Pipeline

```mermaid
flowchart LR
    A["Push to main"] --> B["Jenkins pipeline"]
    B --> C["Build images"]
    C --> D["Push to Docker Hub"]
    D --> E["Start with Docker Compose"]
    E --> F["Health check and email"]
```

Kubernetes rollout is manual: update the image tags in the Deployment YAMLs, then `kubectl apply`.

### Kubernetes

```mermaid
flowchart LR
    U["Browser"] --> IN["NGINX Ingress"]
    IN -->|"/"| FE["profile-frontend"]
    IN -->|"/profile, /images, /health"| BE["profile-backend"]
    HPA["HPA (1 to 5 replicas)"] -.-> BE
    U -->|"port-forward 8081"| ME["mongo-express"]
    BE -->|"mongodb:27017"| DB["mongodb"]
    ME -->|"mongodb:27017"| DB
    DB --- PVC[("mongodb-pvc 1Gi")]
```

All application Services are `ClusterIP`. React calls the relative `/profile` URL, which Ingress routes to the backend. MongoDB and Mongo Express are not exposed through Ingress.

## Kubernetes Roadmap

| Enhancement | Status |
|---|---|
| Deployments and Services (4 components) | ✅ Done |
| PV and PVC | ✅ Done |
| ConfigMaps and Secrets | ✅ Done |
| Liveness and Readiness Probes | ✅ Done |
| Resource Requests and Limits | ✅ Done |
| Ingress | ✅ Done |
| Scaling and Self-Healing | ✅ Done |

**Later goal:** automated Kubernetes deployment through Jenkins.

## Implementation Deep Dives

<details>
<summary><b>Application and API</b></summary>

- `UserProfile.js` loads the profile with `useEffect`, holds state with `useState`, and saves edits (shows "Profile Updated").
- API requests use the relative URL `/profile`.
- Database `user-account`, collection `users`.
- The backend reads the connection string from `process.env.MONGO_URI`.
- No login or input validation; CORS allows all origins. Learning setup, not production.

| Method | Route | Behavior |
|---|---|---|
| GET | `/profile` | Returns the profile; saves a default first if the database is empty |
| PUT | `/profile` | Removes `_id`, then updates (creates if missing) |
| GET | `/images/profile.jpeg` | Serves the profile photo |
| GET | `/health/live` | 200 if the Express process responds |
| GET | `/health/ready` | 200 if a MongoDB ping succeeds, else 503 |

</details>

<details>
<summary><b>Repository structure</b></summary>

```text
Profile_App/
├── backend/          # server.js, Dockerfile, images/profile.jpeg
├── frontend/         # public/, src/ (App.js, UserProfile.js, CSS), Dockerfile
├── kubernetes/       # Deployments, Services, ConfigMap, PVC, Ingress, HPA
├── docker-compose.yaml
├── package.json
└── README.md
```

</details>

<details>
<summary><b>Docker and Docker Compose</b></summary>

| Service | Image | Port | Starts after |
|---|---|---|---|
| mongodb | `mongo` | 27017 | none |
| mongo-express | `mongo-express` | 8081 | mongodb |
| profile-backend | `profile-backend:${BUILD_NUMBER}` | 8000 | mongodb |
| profile-frontend | `profile-frontend:${BUILD_NUMBER}` | 3000 | profile-backend |

- Both Dockerfiles use `node:22-alpine` and `npm install`; no multi-stage builds.
- `package*.json` is copied before source code for layer caching.
- Backend runs `node server.js`; frontend runs the dev server (`npm start`).
- `mongo-data` volume is mounted at `/data/db`; default Compose network.
- `MONGO_URI` is set in the backend service environment.
- No Compose healthchecks or restart policies.

</details>

<details>
<summary><b>CI/CD with Jenkins</b></summary>

- Pipeline code lives in [jenkins-gsl-profileApp](https://github.com/12pavani/jenkins-gsl-profileApp).
- Flow: push to `main` → build → push to Docker Hub → Compose start → health check → email.
- Build 68 produced the images with health endpoints and `MONGO_URI` support:
  - `vislavathpavani5123/profile-backend:68`
  - `vislavathpavani5123/profile-frontend:68`
- Check syntax before building: `node --check backend/server.js`

</details>

<details>
<summary><b>Minikube setup and core deployments</b></summary>

```bash
brew install minikube kubectl
minikube version            # v1.39.0
kubectl version --client    # v1.36.1, Kustomize v5.8.1
minikube start
kubectl get nodes           # minikube Ready, control-plane, v1.37.0
```

- Before the first successful start, `kubectl config current-context` reported no context.
- Images can be loaded from the local Docker cache (first deployment used tag `66`):

```bash
docker images
minikube image load vislavathpavani5123/profile-backend:<tag>
minikube image load vislavathpavani5123/profile-frontend:<tag>
minikube image ls | grep profile
```

| Component | Manifests in `kubernetes/` | Port |
|---|---|---|
| MongoDB | `mongodb-deployment.yaml`, `mongodb-service.yaml` | 27017 |
| Mongo Express | `mongo-express-deployment.yaml`, `mongo-express-service.yaml` | 8081 |
| Backend | `backend-deployment.yaml`, `backend-service.yaml` | 8000 |
| Frontend | `frontend-deployment.yaml`, `frontend-service.yaml` | 3000 |

- App Deployments use `imagePullPolicy: IfNotPresent`.
- Mongo Express connects using `mongodb://admin:password@mongodb:27017/admin` (local practice only).
- The frontend endpoint was located with:

```bash
grep -rn "localhost:8000\|/profile" . --exclude-dir=node_modules --exclude-dir=.git
```

</details>

<details>
<summary><b>Persistent storage (PV and PVC)</b></summary>

`emptyDir` data is lost when the Pod is recreated, so it was replaced with a dynamically provisioned volume (`standard` StorageClass, `k8s.io/minikube-hostpath`).

```yaml
# mongodb-pvc.yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: mongodb-pvc
spec:
  accessModes:
    - ReadWriteOnce      # read-write by a single node
  storageClassName: standard
  resources:
    requests:
      storage: 1Gi
```

```yaml
# mongodb-deployment.yaml
volumeMounts:
  - name: mongo-data
    mountPath: /data/db
volumes:
  - name: mongo-data
    persistentVolumeClaim:
      claimName: mongodb-pvc
```

```bash
kubectl apply -f kubernetes/mongodb-pvc.yaml
kubectl apply -f kubernetes/mongodb-deployment.yaml
kubectl get pvc,pv       # both Bound
```

**Persistence test:** updated the profile → `kubectl delete pod <mongodb-pod>` → Deployment created a replacement → data was still there.

</details>

<details>
<summary><b>ConfigMaps and Secrets</b></summary>

```yaml
# mongodb-configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: mongodb-config
data:
  MONGO_HOST: "mongodb"
  MONGO_PORT: "27017"
  MONGO_DATABASE: "admin"
```

```bash
kubectl apply -f kubernetes/mongodb-configmap.yaml
kubectl create secret generic mongodb-secret \
  --from-literal=MONGO_USERNAME=<username> \
  --from-literal=MONGO_PASSWORD=<password>
kubectl describe configmap mongodb-config
kubectl get secrets
```

- **MongoDB:** `MONGO_INITDB_ROOT_USERNAME` / `PASSWORD` come from the Secret via `secretKeyRef`.
- **Backend:** host, port and database use `configMapKeyRef`; credentials use `secretKeyRef`.
- The URI is built from those variables, which must be defined before it:

```yaml
- name: MONGO_URI
  value: "mongodb://$(MONGO_USERNAME):$(MONGO_PASSWORD)@$(MONGO_HOST):$(MONGO_PORT)/$(MONGO_DATABASE)"
```

- Secrets are base64-encoded by default, which is **not encryption**. Never commit real credentials.

</details>

<details>
<summary><b>Liveness and Readiness Probes</b></summary>

- **Liveness:** restarts the container after repeated failures.
- **Readiness:** removes the Pod from Service endpoints until ready; no restart.

| Component | Check | Liveness delay / period | Readiness delay / period |
|---|---|---|---|
| Backend | HTTP `/health/live`, `/health/ready` on 8000 | 15s / 10s | 10s / 5s |
| Frontend | HTTP `/` on 3000 | 15s / 10s | 10s / 5s |
| MongoDB | TCP 27017 | 15s / 10s | 10s / 5s |
| Mongo Express | Not configured (see Troubleshooting) | n/a | n/a |

```yaml
# Backend example
livenessProbe:
  httpGet: { path: /health/live, port: 8000 }
  initialDelaySeconds: 15
  periodSeconds: 10
readinessProbe:
  httpGet: { path: /health/ready, port: 8000 }
  initialDelaySeconds: 10
  periodSeconds: 5
```

**Code change:** Express now starts first and connects to MongoDB afterwards. The older `isDBConnected` flag and combined `/health` endpoint remain commented out.

```js
app.listen(8000, () => console.log("Server running on port 8000"));
connectDB();

app.get("/health/live", (req, res) => res.status(200).json({ status: "UP" }));

app.get("/health/ready", async (req, res) => {
  try {
    await client.db("admin").command({ ping: 1 });
    res.status(200).json({ status: "READY" });
  } catch (error) {
    res.status(503).json({ status: "NOT READY" });
  }
});
```

- Mongo Express: probing `/` returned `401 Unauthorized`, so its probe config is commented out rather than reporting the container as unhealthy.
- Verified with `curl` on both endpoints and `kubectl describe pod <pod-name>`.
- Frontend probes do not check the backend or database.
- TCP probes do not check MongoDB authentication or queries.

</details>

<details>
<summary><b>Resource Requests and Limits</b></summary>

- **Requests:** CPU and memory Kubernetes uses when scheduling a Pod onto a node.
- **Limits:** maximum CPU and memory a container is allowed to use.

**Minikube node capacity** (`kubectl describe nodes`): 8 CPU cores, ~3.82 GiB memory, 110 Pods.

| Container | CPU request | CPU limit | Memory request | Memory limit |
|---|---|---|---|---|
| Frontend | `100m` | `500m` | `128Mi` | `512Mi` |
| Backend | `100m` | `500m` | `128Mi` | `256Mi` |
| MongoDB | `200m` | `500m` | `256Mi` | `512Mi` |
| Mongo Express | `50m` | `200m` | `64Mi` | `128Mi` |

```bash
# Validate
kubectl apply --dry-run=client -f kubernetes/frontend-deployment.yaml
kubectl apply --dry-run=client -f kubernetes/backend-deployment.yaml
kubectl apply --dry-run=client -f kubernetes/mongodb-deployment.yaml
kubectl apply --dry-run=client -f kubernetes/mongo-express-deployment.yaml

# Apply
kubectl apply -f kubernetes/frontend-deployment.yaml
kubectl apply -f kubernetes/backend-deployment.yaml
kubectl apply -f kubernetes/mongodb-deployment.yaml
kubectl apply -f kubernetes/mongo-express-deployment.yaml

# Verify
kubectl rollout status deployment/profile-frontend
kubectl rollout status deployment/profile-backend
kubectl rollout status deployment/mongodb
kubectl rollout status deployment/mongo-express
kubectl get pods
kubectl get pods,pvc
```

- All four Pods were running and ready, with 0 restarts at final verification.
- `mongodb-pvc` remained `Bound`, with the `/data/db` mount retained.
- **QoS Class:** `Burstable` (verified with `kubectl describe pods`), because requests are lower than limits.

</details>

<details>
<summary><b>Ingress</b></summary>

Ingress gives the app a single HTTP entry point and routes requests to Services by path, using the NGINX Ingress Controller.

```bash
minikube addons enable ingress
kubectl get pods -n ingress-nginx     # controller Running
```

```yaml
# kubernetes/ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: profile-app-ingress
spec:
  ingressClassName: nginx
  rules:
    - http:
        paths:
          - path: /profile
            pathType: Prefix
            backend:
              service:
                name: profile-backend
                port:
                  number: 8000
          - path: /images
            pathType: Prefix
            backend:
              service:
                name: profile-backend
                port:
                  number: 8000
          - path: /health
            pathType: Prefix
            backend:
              service:
                name: profile-backend
                port:
                  number: 8000
          - path: /
            pathType: Prefix
            backend:
              service:
                name: profile-frontend
                port:
                  number: 3000
```

| Request path | Service | Port |
|---|---|---|
| `/` | `profile-frontend` | 3000 |
| `/profile` | `profile-backend` | 8000 |
| `/images` | `profile-backend` | 8000 |
| `/health` | `profile-backend` | 8000 |

```bash
kubectl apply --dry-run=client -f kubernetes/ingress.yaml
kubectl apply -f kubernetes/ingress.yaml
kubectl get ingress
kubectl describe ingress profile-app-ingress
```

**Code changes:**

- `frontend/src/UserProfile.js` uses relative URLs: `axios.get("/profile")` and `axios.put("/profile", profile)`.
- `backend/server.js` sets the default image to `"/images/profile.jpeg"`.
- The existing MongoDB profile record still needs to be checked for its old absolute image URL; the new default does not update existing records.

**Access:**

```bash
minikube service ingress-nginx-controller -n ingress-nginx --url
```

The localhost port is assigned dynamically and may change on restart. This is local access, not a public URL.

**Verification:**

```bash
curl -I http://127.0.0.1:<PORT>/                      # 200 OK
curl -i http://127.0.0.1:<PORT>/profile               # 200 OK, profile JSON
curl -I http://127.0.0.1:<PORT>/images/profile.jpeg   # 200 OK, image/jpeg
curl -i http://127.0.0.1:<PORT>/health/ready          # {"status":"READY"}
curl -i http://127.0.0.1:<PORT>/health/live           # {"status": "UP"}
```

</details>

<details>
<summary><b>Scaling and Self-Healing</b></summary>

A Deployment maintains the desired number of Pod replicas, and its Service routes traffic to the ready ones.

**Manual scaling (backend, 1 → 3 replicas):**

```bash
kubectl get deployments
kubectl scale deployment profile-backend --replicas=3
kubectl get pods -l app=profile-backend          # 3 Running
kubectl get deployment profile-backend           # READY 3/3
kubectl get endpoints profile-backend            # 3 Pod IPs on port 8000
```

**Pod self-healing:** deleted one backend Pod; the Deployment created a replacement while the other two kept running.

```bash
kubectl delete pod <backend-pod-name>
kubectl get pods -l app=profile-backend
```

**Restart policy:** the backend uses `Always`, the default for Deployment-managed Pods.

```bash
kubectl get deployment profile-backend -o jsonpath='{.spec.template.spec.restartPolicy}'
# Always
```

- **Container restart:** the kubelet restarts a terminated container inside the same Pod.
- **Pod replacement:** the Deployment controller replaces a deleted Pod.

**Horizontal Pod Autoscaler (HPA):**

```bash
minikube addons enable metrics-server
kubectl get deployment metrics-server -n kube-system
kubectl top pods          # backend used about 6m-9m CPU per Pod
```

```yaml
# kubernetes/profile-backend-hpa.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: profile-backend-hpa
  namespace: default
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: profile-backend
  minReplicas: 1
  maxReplicas: 5
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 50    # about 50m of the 100m request
```

```bash
kubectl apply --dry-run=client -f kubernetes/profile-backend-hpa.yaml
kubectl apply -f kubernetes/profile-backend-hpa.yaml
kubectl get hpa
kubectl describe hpa profile-backend-hpa    # AbleToScale, ScalingActive, ValidMetricFound
kubectl get hpa -w
```

**Observed scale-down** (after the stabilization period):

| CPU utilization | Backend replicas |
|---|---|
| 7% | 3 |
| 8% | 3 |
| 6% | 3 |
| 4% | 1 |
| 5% | 1 |
| 7% | 1 |

- The backend went from 3 to 1 replica automatically; the other Deployments stayed at 1/1.
- Scale-up (up to 5 replicas) is configured but was not demonstrated, as CPU usage stayed low.

</details>

## Key Learnings & Troubleshooting

<details>
<summary><b>Issues solved and edge cases</b></summary>

| Problem | Cause | Fix |
|---|---|---|
| `DBPathInUse` on `mongod.lock` | RollingUpdate ran two MongoDB Pods on one volume | `strategy: { type: Recreate }` (brief downtime) |
| Mongo Express `CrashLoopBackOff` | HTTP probes got 401 from Basic Auth | Removed its probes; no unauthenticated health endpoint established |
| Frontend `CrashLoopBackOff` / `OOMKilled` (exit code `137`) | `react-scripts start` exceeded the `256Mi` memory limit | Updated image tag `68` → `74` and raised memory limit `256Mi` → `512Mi` |
| API Server stopped, kubeconfig misconfigured | Stale Minikube endpoint | `minikube update-context`, `minikube start`, `minikube status` |
| Minikube "Unable to pick a default driver" | Docker daemon not reachable | Later started successfully; exact fix not recorded |
| Invalid image name in Compose | `BUILD_NUMBER` unset | `export BUILD_NUMBER=local` |
| Port already allocated | 3000, 8000, 8081 or 27017 in use | Stop the process or change the host port |
| "Loading Profile..." stays | API call failed | Check browser console and backend logs |
| Old default profile still shows | Data persisted in the volume | `docker compose down -v` (deletes data) |
| New MongoDB password fails | Root credentials apply only to an empty volume | Recreate the volume or change it inside MongoDB |
| Profile image URL may still point to `localhost` | New default does not update existing records | Check the stored profile record |
| Frontend `npm test` fails | `App.test.js` expects "learn react" | Update the test |

</details>

<details>
<summary><b>Interview Q&A</b></summary>

**Why does the backend use `mongodb` but the frontend a relative URL?**
The backend resolves service names inside the cluster network. React runs in the browser, so it calls `/profile` on the same host and Ingress routes it.

**Does `depends_on` guarantee MongoDB is ready?**
No, only start order. Use a healthcheck with `condition: service_healthy`.

**Why copy `package*.json` first?**
Docker reuses the dependency layer when only source code changes.

**Does data survive container removal?**
Yes, in the `mongo-data` volume, unless removed with `docker compose down -v`.

**Why remove `_id` in PUT?**
`_id` is immutable, and the frontend sends it back as a string, so `$set` would fail.

**`emptyDir` vs PVC?**
`emptyDir` lasts as long as the Pod. A PVC's storage outlives Pod recreation.

**ConfigMap vs Secret?**
Non-sensitive settings vs credentials. Base64 is not encryption.

**Why `Recreate` for MongoDB?**
It stops the old Pod before starting the new one, avoiding a data directory lock.

**Why not ping MongoDB in the liveness probe?**
Restarting the backend would not fix a database outage. Readiness stops traffic instead.

**Requests vs. Limits (and what is `Burstable` QoS)?**
Requests are used for scheduling; limits cap usage. These Pods are `Burstable` because their requests are lower than their limits.

**What causes `OOMKilled` (exit code `137`) and how did you fix it?**
A container exceeding its memory limit can be killed. The frontend hit this at `256Mi`; I moved to image tag `74` and raised the limit to `512Mi`.

**Ingress resource vs Ingress Controller?**
The resource defines the routing rules; the controller (NGINX here) applies them.

**Container restart vs Pod replacement?**
The kubelet restarts a container within its Pod; the Deployment controller creates a new Pod when one is deleted.

**Manual scaling vs HPA?**
`kubectl scale` sets a fixed replica count. HPA adjusts it between set limits based on metrics such as CPU, measured against requests.

**What does port-forwarding do?**
It maps a local port to a `ClusterIP` Service while the command runs.

**How would you make this production-ready?**
Serve a static React build from a multi-stage image, externalize remaining credentials and URLs, pin image versions, add authentication and validation, add Compose healthchecks and restart policies, and stop publishing the database port.

</details>

## Quick Start

### Docker Compose

Needs Git, Docker with Compose, and free ports 3000, 8000, 8081 and 27017.

```bash
git clone https://github.com/12pavani/Profile_App.git
cd Profile_App
export BUILD_NUMBER=local
docker build -t profile-backend:$BUILD_NUMBER backend
docker build -t profile-frontend:$BUILD_NUMBER frontend
docker compose up -d
docker compose ps
```

```bash
docker compose logs -f profile-backend
docker compose down        # keep data
docker compose down -v     # delete data
```

### Kubernetes

```bash
minikube start
minikube addons enable ingress
minikube addons enable metrics-server
kubectl create secret generic mongodb-secret \
  --from-literal=MONGO_USERNAME=<username> \
  --from-literal=MONGO_PASSWORD=<password>
kubectl apply -f kubernetes/
kubectl get pods,deployments,services,pvc,ingress,hpa

# Run each in its own terminal
minikube service ingress-nginx-controller -n ingress-nginx --url
kubectl port-forward service/mongo-express 8081:8081
```

The Secret must match the credentials in the Mongo Express manifest.

| Service | URL |
|---|---|
| Web app (Ingress) | `http://127.0.0.1:<PORT>/` |
| Profile API (Ingress) | `http://127.0.0.1:<PORT>/profile` |
| Mongo Express (login required) | http://localhost:8081 |
