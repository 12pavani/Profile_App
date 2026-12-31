<div align="center">
<h1>Profile App</h1>
<p><strong>A full-stack app to view and edit a personal profile, built with React, Express and MongoDB.</strong>
<strong>It is containerized with Docker, built by a Jenkins pipeline, and deployed to a local Kubernetes cluster on Minikube.</strong></p>
<p><img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&amp;logoColor=black" alt="React" />
<img src="https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&amp;logoColor=white" alt="Node.js" />
<img src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&amp;logoColor=white" alt="Docker" />
<img src="https://img.shields.io/badge/Kubernetes-Minikube-326CE5?logo=kubernetes&amp;logoColor=white" alt="Kubernetes" /></p>
</div>
<table>
<thead>
<tr>
<th>Layer</th>
<th>Technology</th>
</tr>
</thead>
<tbody>
<tr>
<td>Frontend</td>
<td>React 19 (Create React App), Axios</td>
</tr>
<tr>
<td>Backend</td>
<td>Node.js 22, Express 5, official MongoDB driver</td>
</tr>
<tr>
<td>Database</td>
<td>MongoDB, Mongo Express (admin UI)</td>
</tr>
<tr>
<td>Containers</td>
<td>Two Dockerfiles, four-service Docker Compose</td>
</tr>
<tr>
<td>CI/CD</td>
<td>Jenkins: <a href="https://github.com/12pavani/jenkins-gsl-profileApp">jenkins-gsl-profileApp</a></td>
</tr>
<tr>
<td>Orchestration</td>
<td>Kubernetes, Minikube, kubectl, NGINX Ingress Controller, HPA</td>
</tr>
</tbody>
</table>
<h2>What This Project Demonstrates</h2>
<ul>
<li><strong>Full-stack development:</strong> React frontend, Express/MongoDB API and Dockerfiles written from scratch.</li>
<li><strong>CI/CD:</strong> Jenkins builds images and pushes them to Docker Hub.</li>
<li><strong>Configuration:</strong> ConfigMaps and Secrets separate settings and credentials from backend and database Deployments.</li>
<li><strong>Networking:</strong> Path-based routing to the frontend and backend through a single NGINX Ingress entry point.</li>
<li><strong>Reliability:</strong> Persistent storage (tested by deleting the MongoDB Pod), health probes, and CPU/memory requests and limits (<code>Burstable</code> QoS).</li>
<li><strong>Scaling:</strong> Manual scaling, Pod self-healing and a CPU-based Horizontal Pod Autoscaler (scale-down verified).</li>
<li><strong>Troubleshooting:</strong> Resolved a database lock during rollout, a frontend <code>OOMKilled</code> (exit code <code>137</code>) rollout failure, probe 401 failures and a stale kubectl context.</li>
</ul>
<h2>Architecture &amp; CI/CD Flow</h2>
<h3>Pipeline</h3>

```mermaid
flowchart LR
    A["Push to main"] --> B["Jenkins pipeline"]
    B --> C["Build images"]
    C --> D["Push to Docker Hub"]
    D --> E["Start with Docker Compose"]
    E --> F["Health check and email"]
```

<p>Kubernetes rollout is manual: update the image tags in the Deployment YAMLs, then <code>kubectl apply</code>.</p>
<h3>Kubernetes</h3>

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

<p>All application Services are <code>ClusterIP</code>. React calls the relative <code>/profile</code> URL, which Ingress routes to the backend. MongoDB and Mongo Express are not exposed through Ingress.</p>
<h2>Application &amp; Containers</h2>
<p>The application code (React UI, Express/MongoDB API), both Dockerfiles and the Compose file were written from scratch, not cloned from a template. The frontend uses the standard Create React App scaffold.</p>
<details>
<summary><strong>Repository structure</strong></summary>
<pre lang="text"><code>Profile_App/
├── backend/
│   ├── images/
│   │   └── profile.jpeg              # Default profile photo served by the API
│   ├── .dockerignore                 # Keeps node_modules out of the build context
│   ├── Dockerfile                    # Backend image (port 8000)
│   ├── package.json                  # express, mongodb, cors
│   ├── package-lock.json             # Locked backend dependency versions
│   └── server.js                     # Express API, MongoDB connection, health checks
├── frontend/
│   ├── public/
│   │   ├── favicon.ico               # CRA default browser icon
│   │   ├── index.html                # HTML shell with the #root element
│   │   ├── logo192.png               # CRA default app icon (192px)
│   │   ├── logo512.png               # CRA default app icon (512px)
│   │   ├── manifest.json             # CRA default web app manifest
│   │   └── robots.txt                # Crawler rules
│   ├── src/
│   │   ├── App.css                   # CRA default styles (not imported)
│   │   ├── App.js                    # Root component, renders UserProfile
│   │   ├── App.test.js               # CRA default test (currently fails)
│   │   ├── index.css                 # Global base styles
│   │   ├── index.js                  # React 19 entry point
│   │   ├── logo.svg                  # CRA default logo (not imported)
│   │   ├── reportWebVitals.js        # Web Vitals helper (no callback passed)
│   │   ├── setupTests.js             # Loads jest-dom matchers
│   │   ├── UserProfile.css           # Profile card styling and responsive rules
│   │   └── UserProfile.js            # View, edit and save the profile
│   ├── .dockerignore                 # Keeps node_modules out of the build context
│   ├── .gitignore                    # CRA ignore rules
│   ├── Dockerfile                    # Frontend image (port 3000)
│   ├── package.json                  # React, Axios, react-scripts
│   ├── package-lock.json             # Locked frontend dependency versions
│   └── README.md                     # CRA default readme
├── kubernetes/
│   ├── backend-deployment.yaml       # API Pod: probes, resources, env
│   ├── backend-service.yaml          # ClusterIP on 8000
│   ├── frontend-deployment.yaml      # UI Pod: probes, resources
│   ├── frontend-service.yaml         # ClusterIP on 3000
│   ├── ingress.yaml                  # Path-based routing
│   ├── mongo-express-deployment.yaml # Database admin UI Pod
│   ├── mongo-express-service.yaml    # ClusterIP on 8081
│   ├── mongodb-configmap.yaml        # MongoDB host, port, database
│   ├── mongodb-deployment.yaml       # MongoDB Pod with persistent volume
│   ├── mongodb-pvc.yaml              # 1Gi storage claim
│   └── mongodb-service.yaml          # ClusterIP on 27017
├── .gitignore                        # Ignores macOS .DS_Store files
├── docker-compose.yaml               # Four-service local stack
├── package.json                      # Root mongodb dependency (not used by either image)
├── package-lock.json                 # Lock file for the root package
└── README.md
</code></pre>
<p><code>node_modules/</code> and <code>.DS_Store</code> files are omitted.</p>
</details>
<details>
<summary><strong>Backend architecture</strong></summary>
<p><strong>Stack:</strong> Node.js 22 (from the Docker image), CommonJS, one file: <code>backend/server.js</code>. Start it with <code>node server.js</code>.</p>
<table>
<thead>
<tr>
<th>Package</th>
<th>Declared version</th>
<th>Use</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>express</code></td>
<td><code>^5.2.1</code></td>
<td>Routing, JSON body parsing, static files</td>
</tr>
<tr>
<td><code>mongodb</code></td>
<td><code>^7.5.0</code></td>
<td>Official driver (<code>MongoClient</code>)</td>
</tr>
<tr>
<td><code>cors</code></td>
<td><code>^2.8.6</code></td>
<td>Cross-origin headers</td>
</tr>
</tbody>
</table>
<p><code>path</code> is also used (built into Node.js).</p>
<p><strong>Configuration</strong></p>
<table>
<thead>
<tr>
<th>Setting</th>
<th>Value</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>MONGO_URI</code></td>
<td>Required environment variable. The process crashes at startup if it is unset</td>
</tr>
<tr>
<td>Port</td>
<td><code>8000</code>, hard-coded</td>
</tr>
<tr>
<td>Database / collection</td>
<td><code>user-account</code> / <code>users</code></td>
</tr>
</tbody>
</table>
<p><strong>Startup and connection handling</strong></p>
<ol>
<li><code>cors()</code>, <code>express.json()</code> and the <code>/images</code> static folder are registered.</li>
<li>A <code>MongoClient</code> is created from <code>MONGO_URI</code>.</li>
<li><code>app.listen(8000)</code> starts the server.</li>
<li><code>connectDB()</code> runs without blocking the server and retries every 5 seconds until it connects.</li>
</ol>
<p>Until the first connection succeeds, <code>/profile</code> and <code>/health/ready</code> return 503.</p>
<p><strong>Implementation details</strong></p>
<ul>
<li><strong>Default profile:</strong> <code>GET /profile</code> inserts one when the collection is empty (name, email, interests, image <code>/images/profile.jpeg</code>).</li>
<li><strong>Single profile:</strong> both profile routes use the filter <code>{}</code>, so they act on the first document.</li>
<li><strong><code>_id</code> stripping:</strong> <code>PUT</code> removes <code>_id</code> from the body before <code>$set</code>, because MongoDB does not allow it to change.</li>
<li><strong>Upsert:</strong> <code>PUT</code> creates the document if none exists, then returns the stored result.</li>
<li><strong>CORS:</strong> <code>cors()</code> with no options allows all origins.</li>
<li><strong>Errors:</strong> database calls in <code>/profile</code> are wrapped in <code>try/catch</code>, logged, and returned as JSON 500 responses.</li>
<li><strong>Not implemented:</strong> authentication, input validation, custom error middleware, graceful shutdown.</li>
</ul>
</details>
<details>
<summary><strong>Application and API</strong></summary>
<table>
<thead>
<tr>
<th>Method</th>
<th>Route</th>
<th>Request → Response</th>
<th>Behavior</th>
<th>Status codes</th>
</tr>
</thead>
<tbody>
<tr>
<td>GET</td>
<td><code>/profile</code></td>
<td>None → profile JSON (<code>_id</code>, <code>name</code>, <code>email</code>, <code>interests</code>, <code>image</code>)</td>
<td>Returns the profile; saves the default first if empty</td>
<td>200, 500, 503</td>
</tr>
<tr>
<td>PUT</td>
<td><code>/profile</code></td>
<td>JSON fields → <code>{ &quot;message&quot;: &quot;Profile Updated&quot;, &quot;user&quot;: {...} }</code></td>
<td>Removes <code>_id</code>, updates or creates</td>
<td>200, 400, 413, 500, 503</td>
</tr>
<tr>
<td>GET</td>
<td><code>/images/&lt;file&gt;</code></td>
<td>None → file (e.g. <code>profile.jpeg</code>)</td>
<td>Static files from <code>backend/images/</code></td>
<td>200, 404</td>
</tr>
<tr>
<td>GET</td>
<td><code>/health/live</code></td>
<td>None → <code>{ &quot;status&quot;: &quot;UP&quot; }</code></td>
<td>Process responds; no database check</td>
<td>200</td>
</tr>
<tr>
<td>GET</td>
<td><code>/health/ready</code></td>
<td>None → <code>{ &quot;status&quot;: &quot;READY&quot; }</code> or <code>{ &quot;status&quot;: &quot;NOT READY&quot; }</code></td>
<td>Pings the <code>admin</code> database</td>
<td>200, 503</td>
</tr>
</tbody>
</table>
<ul>
<li>Error bodies from the routes: <code>{ &quot;message&quot;: &quot;MongoDB is not ready yet&quot; }</code> (503), <code>{ &quot;message&quot;: &quot;Failed to fetch profile&quot; }</code> or <code>{ &quot;message&quot;: &quot;Failed to update profile&quot; }</code> (500).</li>
<li><code>400</code> (malformed JSON) and <code>413</code> (body over 100 KB) come from Express's JSON parser, not from route code.</li>
<li><code>PUT</code> without a JSON body returns 500. Fields are not validated, so any field sent is stored.</li>
</ul>
</details>
<details>
<summary><strong>Frontend architecture</strong></summary>
<p><strong>Stack:</strong> React and React DOM <code>^19.2.7</code>, Axios <code>^1.18.0</code>, <code>react-scripts</code> <code>5.0.1</code> (Create React App). <code>package.json</code> also lists Testing Library packages and <code>web-vitals</code>.</p>
<p><strong>Component hierarchy</strong></p>
<pre lang="text"><code>index.js              # createRoot + React.StrictMode, imports index.css
└── App.js
    └── UserProfile.js   # all UI logic, imports UserProfile.css
</code></pre>
<p><strong>State (<code>useState</code>)</strong></p>
<table>
<thead>
<tr>
<th>State</th>
<th>Initial</th>
<th>Purpose</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>profile</code></td>
<td><code>{}</code></td>
<td>Profile data shown and edited</td>
</tr>
<tr>
<td><code>loading</code></td>
<td><code>true</code></td>
<td>Shows &quot;Loading Profile...&quot;</td>
</tr>
<tr>
<td><code>editing</code></td>
<td><code>false</code></td>
<td>Switches between view and edit mode</td>
</tr>
</tbody>
</table>
<p><strong>Data flow</strong></p>
<ol>
<li><code>useEffect</code> calls <code>fetchProfile()</code> on mount, which runs <code>axios.get(&quot;/profile&quot;)</code>. In development, <code>StrictMode</code> runs this effect twice.</li>
<li><strong>Edit Profile</strong> shows inputs for <code>name</code>, <code>email</code> and <code>interests</code>.</li>
<li><code>handleChange</code> copies the profile and updates the field matching the input's <code>name</code>.</li>
<li><strong>Save Profile</strong> runs <code>axios.put(&quot;/profile&quot;, profile)</code>, shows a &quot;Profile Updated&quot; alert and returns to view mode.</li>
</ol>
<p><strong>Loading and errors:</strong> errors are only logged with <code>console.log</code>. A failed load stays on &quot;Loading Profile...&quot;; a failed save stays in edit mode. There is no error message, cancel button or saving indicator.</p>
<p><strong>UI features (<code>UserProfile.css</code>)</strong></p>
<ul>
<li>Centered card with a circular profile photo and aligned label/value rows.</li>
<li>Focus styles for inputs and buttons; hover effects only on devices that support hover.</li>
<li>Single-column layout and smaller photo at 420px and below.</li>
<li>Honors <code>prefers-reduced-motion</code>.</li>
</ul>
</details>
<details>
<summary><strong>Dockerfiles</strong></summary>
<table>
<thead>
<tr>
<th>Instruction</th>
<th><code>backend/Dockerfile</code></th>
<th><code>frontend/Dockerfile</code></th>
<th>Purpose</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>FROM</code></td>
<td><code>node:22-alpine</code></td>
<td><code>node:22-alpine</code></td>
<td>Small Alpine-based Node.js image</td>
</tr>
<tr>
<td><code>WORKDIR</code></td>
<td><code>/home/app</code></td>
<td><code>/home/app</code></td>
<td>Working directory for later steps</td>
</tr>
<tr>
<td><code>COPY</code></td>
<td><code>package*.json ./</code></td>
<td><code>package*.json ./</code></td>
<td>Manifests first, for layer caching</td>
</tr>
<tr>
<td><code>RUN</code></td>
<td><code>npm install</code></td>
<td><code>npm install</code></td>
<td>Installs dependencies</td>
</tr>
<tr>
<td><code>COPY</code></td>
<td><code>. .</code></td>
<td><code>. .</code></td>
<td>Copies source; <code>.dockerignore</code> excludes <code>node_modules</code></td>
</tr>
<tr>
<td><code>EXPOSE</code></td>
<td><code>8000</code></td>
<td><code>3000</code></td>
<td>Documents the port (does not publish it)</td>
</tr>
<tr>
<td><code>CMD</code></td>
<td><code>[&quot;node&quot;, &quot;server.js&quot;]</code></td>
<td><code>[&quot;npm&quot;, &quot;start&quot;]</code></td>
<td>Exec-form start command</td>
</tr>
</tbody>
</table>
<p><strong>Design choices</strong></p>
<ul>
<li>The dependency layer is rebuilt only when <code>package*.json</code> changes.</li>
<li>Single-stage builds with no <code>ENTRYPOINT</code> or <code>USER</code> (containers run as the image's default, root).</li>
<li>The frontend runs the development server, not a static production build.</li>
</ul>
</details>
<details>
<summary><strong>Docker and Docker Compose</strong></summary>
<table>
<thead>
<tr>
<th>Service</th>
<th>Image</th>
<th>Ports</th>
<th>Volumes</th>
<th><code>depends_on</code></th>
<th>Environment</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>mongodb</code></td>
<td><code>mongo</code></td>
<td><code>27017:27017</code></td>
<td><code>mongo-data:/data/db</code></td>
<td>none</td>
<td><code>MONGO_INITDB_ROOT_USERNAME</code>, <code>MONGO_INITDB_ROOT_PASSWORD</code></td>
</tr>
<tr>
<td><code>mongo-express</code></td>
<td><code>mongo-express</code></td>
<td><code>8081:8081</code></td>
<td>none</td>
<td><code>mongodb</code></td>
<td><code>ME_CONFIG_MONGODB_ADMINUSERNAME</code>, <code>ME_CONFIG_MONGODB_ADMINPASSWORD</code>, <code>ME_CONFIG_MONGODB_URL</code></td>
</tr>
<tr>
<td><code>profile-backend</code></td>
<td><code>profile-backend:${BUILD_NUMBER}</code></td>
<td><code>8000:8000</code></td>
<td>none</td>
<td><code>mongodb</code></td>
<td><code>MONGO_URI</code></td>
</tr>
<tr>
<td><code>profile-frontend</code></td>
<td><code>profile-frontend:${BUILD_NUMBER}</code></td>
<td><code>3000:3000</code></td>
<td>none</td>
<td><code>profile-backend</code></td>
<td>none</td>
</tr>
</tbody>
</table>
<ul>
<li><strong>Build context:</strong> Compose has no <code>build:</code> entries, so build both app images before <code>docker compose up</code>.</li>
<li><strong>Networking:</strong> the default Compose network; services reach MongoDB by the name <code>mongodb</code>.</li>
<li><strong>Storage:</strong> named volume <code>mongo-data</code> with the <code>local</code> driver.</li>
<li><strong>Startup:</strong> <code>depends_on</code> controls start order only. The backend's retry loop covers a slow MongoDB.</li>
<li><strong>Not configured:</strong> healthchecks, restart policies, image version pins for <code>mongo</code> and <code>mongo-express</code>.</li>
<li><strong>Credentials:</strong> hard-coded in the Compose file, for local practice only.</li>
</ul>
<p><strong>Known limitation (Compose):</strong> the UI calls the relative URL <code>/profile</code>, but no proxy forwards it from port 3000 to the backend. The page stays on &quot;Loading Profile...&quot;. The API works directly at <code>http://localhost:8000/profile</code>. On Kubernetes, Ingress does this routing.</p>
</details>
<h2>Kubernetes Roadmap</h2>
<table>
<thead>
<tr>
<th>Enhancement</th>
<th>Status</th>
</tr>
</thead>
<tbody>
<tr>
<td>Deployments and Services (4 components)</td>
<td>✅ Done</td>
</tr>
<tr>
<td>PV and PVC</td>
<td>✅ Done</td>
</tr>
<tr>
<td>ConfigMaps and Secrets</td>
<td>✅ Done</td>
</tr>
<tr>
<td>Liveness and Readiness Probes</td>
<td>✅ Done</td>
</tr>
<tr>
<td>Resource Requests and Limits</td>
<td>✅ Done</td>
</tr>
<tr>
<td>Ingress</td>
<td>✅ Done</td>
</tr>
<tr>
<td>Scaling and Self-Healing</td>
<td>✅ Done</td>
</tr>
</tbody>
</table>
<p><strong>Later goal:</strong> automated Kubernetes deployment through Jenkins.</p>
<h2>Implementation Deep Dives</h2>
<details>
<summary><strong>CI/CD with Jenkins</strong></summary>
<ul>
<li>Pipeline code lives in <a href="https://github.com/12pavani/jenkins-gsl-profileApp">jenkins-gsl-profileApp</a>.</li>
<li>Flow: push to <code>main</code> → build → push to Docker Hub → Compose start → health check → email.</li>
<li>Build 68 produced the images with health endpoints and <code>MONGO_URI</code> support:
<ul>
<li><code>vislavathpavani5123/profile-backend:68</code></li>
<li><code>vislavathpavani5123/profile-frontend:68</code></li>
</ul>
</li>
<li>Check syntax before building: <code>node --check backend/server.js</code></li>
</ul>
</details>
<details>
<summary><strong>Minikube setup and core deployments</strong></summary>
<pre lang="bash"><code>brew install minikube kubectl
minikube version            # v1.39.0
kubectl version --client    # v1.36.1, Kustomize v5.8.1
minikube start
kubectl get nodes           # minikube Ready, control-plane, v1.37.0
</code></pre>
<ul>
<li>Before the first successful start, <code>kubectl config current-context</code> reported no context.</li>
<li>Images can be loaded from the local Docker cache (first deployment used tag <code>66</code>):</li>
</ul>
<pre lang="bash"><code>docker images
minikube image load vislavathpavani5123/profile-backend:&lt;tag&gt;
minikube image load vislavathpavani5123/profile-frontend:&lt;tag&gt;
minikube image ls | grep profile
</code></pre>
<table>
<thead>
<tr>
<th>Component</th>
<th>Manifests in <code>kubernetes/</code></th>
<th>Port</th>
</tr>
</thead>
<tbody>
<tr>
<td>MongoDB</td>
<td><code>mongodb-deployment.yaml</code>, <code>mongodb-service.yaml</code></td>
<td>27017</td>
</tr>
<tr>
<td>Mongo Express</td>
<td><code>mongo-express-deployment.yaml</code>, <code>mongo-express-service.yaml</code></td>
<td>8081</td>
</tr>
<tr>
<td>Backend</td>
<td><code>backend-deployment.yaml</code>, <code>backend-service.yaml</code></td>
<td>8000</td>
</tr>
<tr>
<td>Frontend</td>
<td><code>frontend-deployment.yaml</code>, <code>frontend-service.yaml</code></td>
<td>3000</td>
</tr>
</tbody>
</table>
<ul>
<li>App Deployments use <code>imagePullPolicy: IfNotPresent</code>.</li>
<li>Mongo Express connects using <code>mongodb://admin:password@mongodb:27017/admin</code> (local practice only).</li>
<li>The frontend endpoint was located with:</li>
</ul>
<pre lang="bash"><code>grep -rn &quot;localhost:8000\|/profile&quot; . --exclude-dir=node_modules --exclude-dir=.git
</code></pre>
</details>
<details>
<summary><strong>Persistent storage (PV and PVC)</strong></summary>
<p><code>emptyDir</code> data is lost when the Pod is recreated, so it was replaced with a dynamically provisioned volume (<code>standard</code> StorageClass, <code>k8s.io/minikube-hostpath</code>).</p>
<pre lang="yaml"><code># mongodb-pvc.yaml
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
</code></pre>
<pre lang="yaml"><code># mongodb-deployment.yaml
volumeMounts:
  - name: mongo-data
    mountPath: /data/db
volumes:
  - name: mongo-data
    persistentVolumeClaim:
      claimName: mongodb-pvc
</code></pre>
<pre lang="bash"><code>kubectl apply -f kubernetes/mongodb-pvc.yaml
kubectl apply -f kubernetes/mongodb-deployment.yaml
kubectl get pvc,pv       # both Bound
</code></pre>
<p><strong>Persistence test:</strong> updated the profile → <code>kubectl delete pod &lt;mongodb-pod&gt;</code> → Deployment created a replacement → data was still there.</p>
</details>
<details>
<summary><strong>ConfigMaps and Secrets</strong></summary>
<pre lang="yaml"><code># mongodb-configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: mongodb-config
data:
  MONGO_HOST: &quot;mongodb&quot;
  MONGO_PORT: &quot;27017&quot;
  MONGO_DATABASE: &quot;admin&quot;
</code></pre>
<pre lang="bash"><code>kubectl apply -f kubernetes/mongodb-configmap.yaml
kubectl create secret generic mongodb-secret \
  --from-literal=MONGO_USERNAME=&lt;username&gt; \
  --from-literal=MONGO_PASSWORD=&lt;password&gt;
kubectl describe configmap mongodb-config
kubectl get secrets
</code></pre>
<ul>
<li><strong>MongoDB:</strong> <code>MONGO_INITDB_ROOT_USERNAME</code> / <code>PASSWORD</code> come from the Secret via <code>secretKeyRef</code>.</li>
<li><strong>Backend:</strong> host, port and database use <code>configMapKeyRef</code>; credentials use <code>secretKeyRef</code>.</li>
<li>The URI is built from those variables, which must be defined before it:</li>
</ul>
<pre lang="yaml"><code>- name: MONGO_URI
  value: &quot;mongodb://$(MONGO_USERNAME):$(MONGO_PASSWORD)@$(MONGO_HOST):$(MONGO_PORT)/$(MONGO_DATABASE)&quot;
</code></pre>
<ul>
<li>Secrets are base64-encoded by default, which is <strong>not encryption</strong>. Never commit real credentials.</li>
</ul>
</details>
<details>
<summary><strong>Liveness and Readiness Probes</strong></summary>
<ul>
<li><strong>Liveness:</strong> restarts the container after repeated failures.</li>
<li><strong>Readiness:</strong> removes the Pod from Service endpoints until ready; no restart.</li>
</ul>
<table>
<thead>
<tr>
<th>Component</th>
<th>Check</th>
<th>Liveness delay / period</th>
<th>Readiness delay / period</th>
</tr>
</thead>
<tbody>
<tr>
<td>Backend</td>
<td>HTTP <code>/health/live</code>, <code>/health/ready</code> on 8000</td>
<td>15s / 10s</td>
<td>10s / 5s</td>
</tr>
<tr>
<td>Frontend</td>
<td>HTTP <code>/</code> on 3000</td>
<td>15s / 10s</td>
<td>10s / 5s</td>
</tr>
<tr>
<td>MongoDB</td>
<td>TCP 27017</td>
<td>15s / 10s</td>
<td>10s / 5s</td>
</tr>
<tr>
<td>Mongo Express</td>
<td>Not configured (see Troubleshooting)</td>
<td>n/a</td>
<td>n/a</td>
</tr>
</tbody>
</table>
<pre lang="yaml"><code># Backend example
livenessProbe:
  httpGet: { path: /health/live, port: 8000 }
  initialDelaySeconds: 15
  periodSeconds: 10
readinessProbe:
  httpGet: { path: /health/ready, port: 8000 }
  initialDelaySeconds: 10
  periodSeconds: 5
</code></pre>
<p><strong>Code change:</strong> Express now starts first and connects to MongoDB afterwards. The older <code>isDBConnected</code> flag and combined <code>/health</code> endpoint remain commented out.</p>
<pre lang="js"><code>app.listen(8000, () =&gt; console.log(&quot;Server running on port 8000&quot;));
connectDB();
&#10;app.get(&quot;/health/live&quot;, (req, res) =&gt; res.status(200).json({ status: &quot;UP&quot; }));
&#10;app.get(&quot;/health/ready&quot;, async (req, res) =&gt; {
  try {
    await client.db(&quot;admin&quot;).command({ ping: 1 });
    res.status(200).json({ status: &quot;READY&quot; });
  } catch (error) {
    res.status(503).json({ status: &quot;NOT READY&quot; });
  }
});
</code></pre>
<ul>
<li>Mongo Express: probing <code>/</code> returned <code>401 Unauthorized</code>, so its probe config is commented out rather than reporting the container as unhealthy.</li>
<li>Verified with <code>curl</code> on both endpoints and <code>kubectl describe pod &lt;pod-name&gt;</code>.</li>
<li>Frontend probes do not check the backend or database.</li>
<li>TCP probes do not check MongoDB authentication or queries.</li>
</ul>
</details>
<details>
<summary><strong>Resource Requests and Limits</strong></summary>
<ul>
<li><strong>Requests:</strong> CPU and memory Kubernetes uses when scheduling a Pod onto a node.</li>
<li><strong>Limits:</strong> maximum CPU and memory a container is allowed to use.</li>
</ul>
<p><strong>Minikube node capacity</strong> (<code>kubectl describe nodes</code>): 8 CPU cores, ~3.82 GiB memory, 110 Pods.</p>
<table>
<thead>
<tr>
<th>Container</th>
<th>CPU request</th>
<th>CPU limit</th>
<th>Memory request</th>
<th>Memory limit</th>
</tr>
</thead>
<tbody>
<tr>
<td>Frontend</td>
<td><code>100m</code></td>
<td><code>500m</code></td>
<td><code>128Mi</code></td>
<td><code>512Mi</code></td>
</tr>
<tr>
<td>Backend</td>
<td><code>100m</code></td>
<td><code>500m</code></td>
<td><code>128Mi</code></td>
<td><code>256Mi</code></td>
</tr>
<tr>
<td>MongoDB</td>
<td><code>200m</code></td>
<td><code>500m</code></td>
<td><code>256Mi</code></td>
<td><code>512Mi</code></td>
</tr>
<tr>
<td>Mongo Express</td>
<td><code>50m</code></td>
<td><code>200m</code></td>
<td><code>64Mi</code></td>
<td><code>128Mi</code></td>
</tr>
</tbody>
</table>
<pre lang="bash"><code># Validate
kubectl apply --dry-run=client -f kubernetes/frontend-deployment.yaml
kubectl apply --dry-run=client -f kubernetes/backend-deployment.yaml
kubectl apply --dry-run=client -f kubernetes/mongodb-deployment.yaml
kubectl apply --dry-run=client -f kubernetes/mongo-express-deployment.yaml
&#10;# Apply
kubectl apply -f kubernetes/frontend-deployment.yaml
kubectl apply -f kubernetes/backend-deployment.yaml
kubectl apply -f kubernetes/mongodb-deployment.yaml
kubectl apply -f kubernetes/mongo-express-deployment.yaml
&#10;# Verify
kubectl rollout status deployment/profile-frontend
kubectl rollout status deployment/profile-backend
kubectl rollout status deployment/mongodb
kubectl rollout status deployment/mongo-express
kubectl get pods
kubectl get pods,pvc
</code></pre>
<ul>
<li>All four Pods were running and ready, with 0 restarts at final verification.</li>
<li><code>mongodb-pvc</code> remained <code>Bound</code>, with the <code>/data/db</code> mount retained.</li>
<li><strong>QoS Class:</strong> <code>Burstable</code> (verified with <code>kubectl describe pods</code>), because requests are lower than limits.</li>
</ul>
</details>
<details>
<summary><strong>Ingress</strong></summary>
<p>Ingress gives the app a single HTTP entry point and routes requests to Services by path, using the NGINX Ingress Controller.</p>
<pre lang="bash"><code>minikube addons enable ingress
kubectl get pods -n ingress-nginx     # controller Running
</code></pre>
<pre lang="yaml"><code># kubernetes/ingress.yaml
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
</code></pre>
<table>
<thead>
<tr>
<th>Request path</th>
<th>Service</th>
<th>Port</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>/</code></td>
<td><code>profile-frontend</code></td>
<td>3000</td>
</tr>
<tr>
<td><code>/profile</code></td>
<td><code>profile-backend</code></td>
<td>8000</td>
</tr>
<tr>
<td><code>/images</code></td>
<td><code>profile-backend</code></td>
<td>8000</td>
</tr>
<tr>
<td><code>/health</code></td>
<td><code>profile-backend</code></td>
<td>8000</td>
</tr>
</tbody>
</table>
<pre lang="bash"><code>kubectl apply --dry-run=client -f kubernetes/ingress.yaml
kubectl apply -f kubernetes/ingress.yaml
kubectl get ingress
kubectl describe ingress profile-app-ingress
</code></pre>
<p><strong>Code changes:</strong></p>
<ul>
<li><code>frontend/src/UserProfile.js</code> uses relative URLs: <code>axios.get(&quot;/profile&quot;)</code> and <code>axios.put(&quot;/profile&quot;, profile)</code>.</li>
<li><code>backend/server.js</code> sets the default image to <code>&quot;/images/profile.jpeg&quot;</code>.</li>
<li>The existing MongoDB profile record still needs to be checked for its old absolute image URL; the new default does not update existing records.</li>
</ul>
<p><strong>Access:</strong></p>
<pre lang="bash"><code>minikube service ingress-nginx-controller -n ingress-nginx --url
</code></pre>
<p>The localhost port is assigned dynamically and may change on restart. This is local access, not a public URL.</p>
<p><strong>Verification:</strong></p>
<pre lang="bash"><code>curl -I http://127.0.0.1:&lt;PORT&gt;/                      # 200 OK
curl -i http://127.0.0.1:&lt;PORT&gt;/profile               # 200 OK, profile JSON
curl -I http://127.0.0.1:&lt;PORT&gt;/images/profile.jpeg   # 200 OK, image/jpeg
curl -i http://127.0.0.1:&lt;PORT&gt;/health/ready          # {&quot;status&quot;:&quot;READY&quot;}
curl -i http://127.0.0.1:&lt;PORT&gt;/health/live           # {&quot;status&quot;: &quot;UP&quot;}
</code></pre>
</details>
<details>
<summary><strong>Scaling and Self-Healing</strong></summary>
<p>A Deployment maintains the desired number of Pod replicas, and its Service routes traffic to the ready ones.</p>
<p><strong>Manual scaling (backend, 1 → 3 replicas):</strong></p>
<pre lang="bash"><code>kubectl get deployments
kubectl scale deployment profile-backend --replicas=3
kubectl get pods -l app=profile-backend          # 3 Running
kubectl get deployment profile-backend           # READY 3/3
kubectl get endpoints profile-backend            # 3 Pod IPs on port 8000
</code></pre>
<p><strong>Pod self-healing:</strong> deleted one backend Pod; the Deployment created a replacement while the other two kept running.</p>
<pre lang="bash"><code>kubectl delete pod &lt;backend-pod-name&gt;
kubectl get pods -l app=profile-backend
</code></pre>
<p><strong>Restart policy:</strong> the backend uses <code>Always</code>, the default for Deployment-managed Pods.</p>
<pre lang="bash"><code>kubectl get deployment profile-backend -o jsonpath='{.spec.template.spec.restartPolicy}'
# Always
</code></pre>
<ul>
<li><strong>Container restart:</strong> the kubelet restarts a terminated container inside the same Pod.</li>
<li><strong>Pod replacement:</strong> the Deployment controller replaces a deleted Pod.</li>
</ul>
<p><strong>Horizontal Pod Autoscaler (HPA):</strong></p>
<pre lang="bash"><code>minikube addons enable metrics-server
kubectl get deployment metrics-server -n kube-system
kubectl top pods          # backend used about 6m-9m CPU per Pod
</code></pre>
<pre lang="yaml"><code># kubernetes/profile-backend-hpa.yaml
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
</code></pre>
<pre lang="bash"><code>kubectl apply --dry-run=client -f kubernetes/profile-backend-hpa.yaml
kubectl apply -f kubernetes/profile-backend-hpa.yaml
kubectl get hpa
kubectl describe hpa profile-backend-hpa    # AbleToScale, ScalingActive, ValidMetricFound
kubectl get hpa -w
</code></pre>
<p><strong>Observed scale-down</strong> (after the stabilization period):</p>
<table>
<thead>
<tr>
<th>CPU utilization</th>
<th>Backend replicas</th>
</tr>
</thead>
<tbody>
<tr>
<td>7%</td>
<td>3</td>
</tr>
<tr>
<td>8%</td>
<td>3</td>
</tr>
<tr>
<td>6%</td>
<td>3</td>
</tr>
<tr>
<td>4%</td>
<td>1</td>
</tr>
<tr>
<td>5%</td>
<td>1</td>
</tr>
<tr>
<td>7%</td>
<td>1</td>
</tr>
</tbody>
</table>
<ul>
<li>The backend went from 3 to 1 replica automatically; the other Deployments stayed at 1/1.</li>
<li>Scale-up (up to 5 replicas) is configured but was not demonstrated, as CPU usage stayed low.</li>
</ul>
</details>
<h2>Key Learnings &amp; Troubleshooting</h2>
<details>
<summary><strong>Issues solved and edge cases</strong></summary>
<table>
<thead>
<tr>
<th>Problem</th>
<th>Cause</th>
<th>Fix</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>DBPathInUse</code> on <code>mongod.lock</code></td>
<td>RollingUpdate ran two MongoDB Pods on one volume</td>
<td><code>strategy: { type: Recreate }</code> (brief downtime)</td>
</tr>
<tr>
<td>Mongo Express <code>CrashLoopBackOff</code></td>
<td>HTTP probes got 401 from Basic Auth</td>
<td>Removed its probes; no unauthenticated health endpoint established</td>
</tr>
<tr>
<td>Frontend <code>CrashLoopBackOff</code> / <code>OOMKilled</code> (exit code <code>137</code>)</td>
<td><code>react-scripts start</code> exceeded the <code>256Mi</code> memory limit</td>
<td>Updated image tag <code>68</code> → <code>74</code> and raised memory limit <code>256Mi</code> → <code>512Mi</code></td>
</tr>
<tr>
<td>API Server stopped, kubeconfig misconfigured</td>
<td>Stale Minikube endpoint</td>
<td><code>minikube update-context</code>, <code>minikube start</code>, <code>minikube status</code></td>
</tr>
<tr>
<td>Minikube &quot;Unable to pick a default driver&quot;</td>
<td>Docker daemon not reachable</td>
<td>Later started successfully; exact fix not recorded</td>
</tr>
<tr>
<td>Invalid image name in Compose</td>
<td><code>BUILD_NUMBER</code> unset</td>
<td><code>export BUILD_NUMBER=local</code></td>
</tr>
<tr>
<td>Port already allocated</td>
<td>3000, 8000, 8081 or 27017 in use</td>
<td>Stop the process or change the host port</td>
</tr>
<tr>
<td>&quot;Loading Profile...&quot; stays</td>
<td>API call failed</td>
<td>Check browser console and backend logs</td>
</tr>
<tr>
<td>Old default profile still shows</td>
<td>Data persisted in the volume</td>
<td><code>docker compose down -v</code> (deletes data)</td>
</tr>
<tr>
<td>New MongoDB password fails</td>
<td>Root credentials apply only to an empty volume</td>
<td>Recreate the volume or change it inside MongoDB</td>
</tr>
<tr>
<td>Profile image URL may still point to <code>localhost</code></td>
<td>New default does not update existing records</td>
<td>Check the stored profile record</td>
</tr>
<tr>
<td>Frontend <code>npm test</code> fails</td>
<td><code>App.test.js</code> expects &quot;learn react&quot;</td>
<td>Update the test</td>
</tr>
</tbody>
</table>
</details>
<details>
<summary><strong>Interview Q&A</strong></summary>
<p><strong>Why does the backend use <code>mongodb</code> but the frontend a relative URL?</strong>
The backend resolves service names inside the cluster network. React runs in the browser, so it calls <code>/profile</code> on the same host and Ingress routes it.</p>
<p><strong>Does <code>depends_on</code> guarantee MongoDB is ready?</strong>
No, only start order. Use a healthcheck with <code>condition: service_healthy</code>.</p>
<p><strong>Why copy <code>package*.json</code> first?</strong>
Docker reuses the dependency layer when only source code changes.</p>
<p><strong>Does data survive container removal?</strong>
Yes, in the <code>mongo-data</code> volume, unless removed with <code>docker compose down -v</code>.</p>
<p><strong>Why remove <code>_id</code> in PUT?</strong>
<code>_id</code> is immutable, and the frontend sends it back as a string, so <code>$set</code> would fail.</p>
<p><strong><code>emptyDir</code> vs PVC?</strong>
<code>emptyDir</code> lasts as long as the Pod. A PVC's storage outlives Pod recreation.</p>
<p><strong>ConfigMap vs Secret?</strong>
Non-sensitive settings vs credentials. Base64 is not encryption.</p>
<p><strong>Why <code>Recreate</code> for MongoDB?</strong>
It stops the old Pod before starting the new one, avoiding a data directory lock.</p>
<p><strong>Why not ping MongoDB in the liveness probe?</strong>
Restarting the backend would not fix a database outage. Readiness stops traffic instead.</p>
<p><strong>Requests vs. Limits (and what is <code>Burstable</code> QoS)?</strong>
Requests are used for scheduling; limits cap usage. These Pods are <code>Burstable</code> because their requests are lower than their limits.</p>
<p><strong>What causes <code>OOMKilled</code> (exit code <code>137</code>) and how did you fix it?</strong>
A container exceeding its memory limit can be killed. The frontend hit this at <code>256Mi</code>; I moved to image tag <code>74</code> and raised the limit to <code>512Mi</code>.</p>
<p><strong>Ingress resource vs Ingress Controller?</strong>
The resource defines the routing rules; the controller (NGINX here) applies them.</p>
<p><strong>Container restart vs Pod replacement?</strong>
The kubelet restarts a container within its Pod; the Deployment controller creates a new Pod when one is deleted.</p>
<p><strong>Manual scaling vs HPA?</strong>
<code>kubectl scale</code> sets a fixed replica count. HPA adjusts it between set limits based on metrics such as CPU, measured against requests.</p>
<p><strong>What does port-forwarding do?</strong>
It maps a local port to a <code>ClusterIP</code> Service while the command runs.</p>
<p><strong>How would you make this production-ready?</strong>
Serve a static React build from a multi-stage image, externalize remaining credentials and URLs, pin image versions, add authentication and validation, add Compose healthchecks and restart policies, and stop publishing the database port.</p>
</details>
<h2>Quick Start</h2>
<h3>Docker Compose</h3>
<p>Needs Git, Docker with Compose, and free ports 3000, 8000, 8081 and 27017.</p>
<pre lang="bash"><code>git clone https://github.com/12pavani/Profile_App.git
cd Profile_App
export BUILD_NUMBER=local
docker build -t profile-backend:$BUILD_NUMBER backend
docker build -t profile-frontend:$BUILD_NUMBER frontend
docker compose up -d
docker compose ps
</code></pre>
<pre lang="bash"><code>docker compose logs -f profile-backend
docker compose down        # keep data
docker compose down -v     # delete data
</code></pre>
<h3>Kubernetes</h3>
<pre lang="bash"><code>minikube start
minikube addons enable ingress
minikube addons enable metrics-server
kubectl create secret generic mongodb-secret \
  --from-literal=MONGO_USERNAME=&lt;username&gt; \
  --from-literal=MONGO_PASSWORD=&lt;password&gt;
kubectl apply -f kubernetes/
kubectl get pods,deployments,services,pvc,ingress,hpa
&#10;# Run each in its own terminal
minikube service ingress-nginx-controller -n ingress-nginx --url
kubectl port-forward service/mongo-express 8081:8081
</code></pre>
<p>The Secret must match the credentials in the Mongo Express manifest.</p>
<table>
<thead>
<tr>
<th>Service</th>
<th>URL</th>
</tr>
</thead>
<tbody>
<tr>
<td>Web app (Ingress)</td>
<td><code>http://127.0.0.1:&lt;PORT&gt;/</code></td>
</tr>
<tr>
<td>Profile API (Ingress)</td>
<td><code>http://127.0.0.1:&lt;PORT&gt;/profile</code></td>
</tr>
<tr>
<td>Mongo Express (login required)</td>
<td><a href="http://localhost:8081">http://localhost:8081</a></td>
</tr>
</tbody>
</table>
