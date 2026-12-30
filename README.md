<div align="center">

<h1>Profile App</h1>

<p><b>A small full-stack web app to view and edit a personal profile, packaged with Docker.</b></p>

<p>
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19">
  <img src="https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white" alt="Node.js 22">
  <img src="https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white" alt="Express 5">
  <img src="https://img.shields.io/badge/MongoDB-database-47A248?logo=mongodb&logoColor=white" alt="MongoDB">
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white" alt="Docker Compose">
</p>

<p>
  <a href="#about">About</a> |
  <a href="#architecture">Architecture</a> |
  <a href="#structure">Structure</a> |
  <a href="#deep-dive">Deep Dive</a> |
  <a href="#run">Run Locally</a> |
  <a href="#interview">Interview Q&amp;A</a> |
  <a href="#troubleshooting">Troubleshooting</a> |
  <a href="#kubernetes">Kubernetes</a>
</p>

</div>

<hr>

<a name="about"></a>

## What Is This Project?

### Explain Like I'm New

This is a digital profile card with a photo, name, email and interests. Click <b>Edit Profile</b>, change the text and save it. The changes are stored in a database, so they are still there when you reload the page.

Docker packs each part of the app into its own box with everything it needs, so it can run the same way on different computers.

### For Engineers & Recruiters

<table>
  <thead>
    <tr><th>Layer</th><th>Technology</th></tr>
  </thead>
  <tbody>
    <tr><td>Frontend</td><td>React 19 (Create React App) with Axios</td></tr>
    <tr><td>Backend</td><td>Node.js 22, Express 5, official MongoDB driver</td></tr>
    <tr><td>Database</td><td>MongoDB, with Mongo Express as a web admin UI</td></tr>
    <tr><td>Containers</td><td>Two Dockerfiles and a four-service Docker Compose file</td></tr>
    <tr><td>CI/CD</td><td>Maintained separately in <a href="https://github.com/12pavani/jenkins-gsl-profileApp">jenkins-gsl-profileApp</a></td></tr>
    <tr><td>Kubernetes</td><td>In progress</td></tr>
  </tbody>
</table>

<a name="architecture"></a>

## Architecture & Workflow

### How the app runs

```mermaid
flowchart LR
    U["Browser"] -->|"localhost:3000"| FE["profile-frontend<br/>React dev server"]
    U -->|"localhost:8000<br/>GET and PUT /profile"| BE["profile-backend<br/>Express"]
    BE -->|"mongodb:27017"| DB[("mongodb")]
    U -->|"localhost:8081"| ME["mongo-express"]
    ME -->|"mongodb:27017"| DB
    DB --- V[("volume: mongo-data")]
```

The React code runs in your browser, so it calls the backend at <code>localhost:8000</code>. The backend runs inside Docker, so it reaches the database by its service name, <code>mongodb</code>.

### From code to running app

```mermaid
flowchart LR
    A["Push to main"] --> B["Jenkins pipeline<br/>separate repository"]
    B --> C["Build images"]
    C --> D["Push to Docker Hub"]
    D --> E["Start with Docker Compose"]
    E --> F["Health check and email"]
```

<a name="structure"></a>

## Repository Structure

```text
Profile_App/
├── backend/
│   ├── images/profile.jpeg   # Default profile photo
│   ├── .dockerignore         # Excludes node_modules from the image
│   ├── Dockerfile            # Backend image
│   ├── package.json          # express, mongodb, cors
│   ├── package-lock.json
│   └── server.js             # REST API and database connection
├── frontend/
│   ├── public/               # HTML template, icons, manifest
│   ├── src/
│   │   ├── index.js          # React entry point
│   │   ├── App.js            # Renders the profile component
│   │   ├── UserProfile.js    # Load, edit and save the profile
│   │   └── UserProfile.css   # Profile card styling
│   ├── .dockerignore
│   ├── Dockerfile            # Frontend image
│   ├── package.json
│   └── package-lock.json
├── docker-compose.yaml       # Database, admin UI, backend, frontend
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

<a name="deep-dive"></a>

## Deep Dive

<details>
<summary><b>Frontend</b></summary>

<br>

<ul>
  <li><code>UserProfile.js</code> loads the profile when the page opens.</li>
  <li><b>Edit Profile</b> turns name, email and interests into input fields.</li>
  <li><b>Save Profile</b> sends the data to the backend and shows a "Profile Updated" alert.</li>
  <li>State is managed with <code>useState</code>; the first load uses <code>useEffect</code>.</li>
  <li>The API address is hardcoded as <code>http://localhost:8000/profile</code>.</li>
</ul>

</details>

<details>
<summary><b>Backend and Database</b></summary>

<br>

<table>
  <thead>
    <tr><th>Method</th><th>Route</th><th>What it does</th></tr>
  </thead>
  <tbody>
    <tr><td>GET</td><td><code>/profile</code></td><td>Returns the profile. If the database is empty, saves a default profile first.</td></tr>
    <tr><td>PUT</td><td><code>/profile</code></td><td>Removes <code>_id</code> from the request, then updates the profile (creates it if missing).</td></tr>
    <tr><td>GET</td><td><code>/images/profile.jpeg</code></td><td>Serves the profile photo.</td></tr>
  </tbody>
</table>

<ul>
  <li><b>Database:</b> <code>user-account</code>, collection <code>users</code>.</li>
  <li>The server starts listening only after it connects to MongoDB.</li>
  <li>The connection string is hardcoded in <code>server.js</code>. The <code>MONGO_URI</code> variable in Compose is not read by the code.</li>
  <li>There is no login or input validation, and CORS allows all origins. This is a learning setup, not a production one.</li>
</ul>

</details>

<details>
<summary><b>Docker and Docker Compose</b></summary>

<br>

<table>
  <thead>
    <tr><th>Service</th><th>Image</th><th>Port</th><th>Starts after</th></tr>
  </thead>
  <tbody>
    <tr><td>mongodb</td><td><code>mongo</code></td><td>27017</td><td>none</td></tr>
    <tr><td>mongo-express</td><td><code>mongo-express</code></td><td>8081</td><td>mongodb</td></tr>
    <tr><td>profile-backend</td><td><code>profile-backend:${BUILD_NUMBER}</code></td><td>8000</td><td>mongodb</td></tr>
    <tr><td>profile-frontend</td><td><code>profile-frontend:${BUILD_NUMBER}</code></td><td>3000</td><td>profile-backend</td></tr>
  </tbody>
</table>

<ul>
  <li>Both Dockerfiles use <code>node:22-alpine</code> and run <code>npm install</code>.</li>
  <li><code>package*.json</code> is copied before the source code, so Docker can reuse the dependency layer.</li>
  <li>The backend runs <code>node server.js</code>. The frontend runs <code>npm start</code>, which is the development server.</li>
  <li>No multi-stage builds.</li>
  <li>The <code>mongo-data</code> volume keeps database files at <code>/data/db</code>.</li>
  <li>No custom network is declared, so Compose's default network is used.</li>
  <li>No healthchecks or restart policies are defined.</li>
</ul>

</details>

<a name="run"></a>

## How to Run Locally

<b>Prerequisites:</b> Git, Docker with Docker Compose, and free ports 3000, 8000, 8081 and 27017.

```bash
git clone https://github.com/12pavani/Profile_App.git
cd Profile_App

# Image tag used by docker-compose.yaml
export BUILD_NUMBER=local

docker build -t profile-backend:$BUILD_NUMBER backend
docker build -t profile-frontend:$BUILD_NUMBER frontend

docker compose up -d
docker compose ps
```

<table>
  <thead>
    <tr><th>Open</th><th>URL</th></tr>
  </thead>
  <tbody>
    <tr><td>Web app</td><td><code>http://localhost:3000</code></td></tr>
    <tr><td>Profile API</td><td><code>http://localhost:8000/profile</code></td></tr>
    <tr><td>Mongo Express</td><td><code>http://localhost:8081</code></td></tr>
  </tbody>
</table>

Mongo Express may ask for a web login. It is not set in this repo, so the image's default applies.

```bash
docker compose logs -f profile-backend   # follow backend logs
docker compose down                      # stop, keep data
docker compose down -v                   # stop and delete data
```

<b>Credentials:</b> the Compose file uses <code>admin</code> / <code>password</code> for MongoDB. Use these for local practice only.

<a name="interview"></a>

## Interview Q&A Cheat Sheet

<details>
<summary><b>1. Why does the backend use <code>mongodb</code> as the hostname, but the frontend uses <code>localhost</code>?</b></summary>
<br>
The backend runs inside the Compose network, where service names resolve to containers. The React code runs in the user's browser, outside that network, so it uses the published port on <code>localhost</code>.
</details>

<details>
<summary><b>2. Does <code>depends_on</code> guarantee that MongoDB is ready?</b></summary>
<br>
No. It only controls start order. A better setup adds a MongoDB healthcheck and uses <code>condition: service_healthy</code>.
</details>

<details>
<summary><b>3. Why copy <code>package*.json</code> before the rest of the code?</b></summary>
<br>
Layer caching. If only source files change, Docker reuses the installed dependencies and the build is faster.
</details>

<details>
<summary><b>4. What happens to the data when the containers are removed?</b></summary>
<br>
It stays in the <code>mongo-data</code> volume. It is deleted only if the volume is removed, for example with <code>docker compose down -v</code>.
</details>

<details>
<summary><b>5. Why does the PUT route remove <code>_id</code>?</b></summary>
<br>
MongoDB does not allow <code>_id</code> to be changed. The frontend sends back the whole profile, including <code>_id</code> as a string, so including it in <code>$set</code> would fail.
</details>

<details>
<summary><b>6. How would you make this production-ready?</b></summary>
<br>
Build the React app and serve static files in a multi-stage image, move credentials and URLs into environment variables or secrets, pin image versions, add healthchecks and restart policies, add authentication and input validation, and stop publishing the database port.
</details>

<a name="troubleshooting"></a>

## Troubleshooting & Gotchas

<table>
  <thead>
    <tr><th>Problem</th><th>Likely cause</th><th>What to do</th></tr>
  </thead>
  <tbody>
    <tr><td>Compose reports an invalid image name</td><td><code>BUILD_NUMBER</code> is not set</td><td>Run <code>export BUILD_NUMBER=local</code> in the same terminal.</td></tr>
    <tr><td>"port is already allocated"</td><td>3000, 8000, 8081 or 27017 is in use</td><td>Stop the other process or change the host port.</td></tr>
    <tr><td>Page stays on "Loading Profile..."</td><td>The API call failed</td><td>Check the browser console and the backend logs.</td></tr>
    <tr><td>Backend is running but not answering</td><td>MongoDB connection failed, so the server never started listening</td><td><code>docker compose restart profile-backend</code></td></tr>
    <tr><td>Changing <code>MONGO_URI</code> has no effect</td><td>The code does not read it</td><td>Edit <code>server.js</code>, or change it to use <code>process.env.MONGO_URI</code>.</td></tr>
    <tr><td>Changed the default profile, but the old one shows</td><td>The old profile is saved in the volume</td><td><code>docker compose down -v</code> (deletes data).</td></tr>
    <tr><td>Changed the MongoDB password, login fails</td><td>Root credentials are set only on an empty volume</td><td>Recreate the volume, or change the password inside MongoDB.</td></tr>
    <tr><td>App does not work from another device</td><td>The API and image URLs point to <code>localhost</code></td><td>Make the URLs configurable.</td></tr>
    <tr><td><code>npm test</code> fails in the frontend</td><td><code>App.test.js</code> still looks for the default "learn react" text</td><td>Update the test to match the profile page.</td></tr>
  </tbody>
</table>

<hr>

<a name="kubernetes"></a>

## Kubernetes Extension 

<div align="center">

<h1>Kubernetes Deployment – Profile App</h1>

<p>
  <b>Extending an existing containerized application with Kubernetes using Minikube and kubectl.</b>
</p>

<p>
  <img src="https://img.shields.io/badge/Kubernetes-Learning%20in%20Progress-326CE5?logo=kubernetes&logoColor=white" alt="Kubernetes">
  <img src="https://img.shields.io/badge/Minikube-Local%20Cluster-2E6DB4?logo=kubernetes&logoColor=white" alt="Minikube">
  <img src="https://img.shields.io/badge/kubectl-Installed-326CE5?logo=kubernetes&logoColor=white" alt="kubectl">
</p>

</div>

<hr>

<h2>1. Objective</h2>

<p>
  The objective of this phase is to extend the existing containerized Profile App by learning Kubernetes and deploying its application components on a local Kubernetes cluster.
</p>

<p>
  Minikube is used to run Kubernetes locally, while kubectl is used to interact with the cluster and manage Kubernetes resources.
</p>

<h2>2. Tools and Environment Setup</h2>

<table>
  <thead>
    <tr>
      <th>Tool</th>
      <th>Purpose</th>
      <th>Installation</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Minikube</td>
      <td>Runs a local Kubernetes cluster</td>
      <td>Homebrew</td>
    </tr>
    <tr>
      <td>kubectl</td>
      <td>Command-line tool to interact with Kubernetes</td>
      <td>Homebrew</td>
    </tr>
    <tr>
      <td>Docker</td>
      <td>Container runtime considered as the Minikube driver</td>
      <td>Docker Desktop environment</td>
    </tr>
  </tbody>
</table>

<h3>2.1 Install Minikube</h3>

<p>Installed Minikube using Homebrew:</p>

<pre><code>brew install minikube</code></pre>

<p>Verified the installation:</p>

<pre><code>minikube version</code></pre>

<p>Installed version:</p>

<pre><code>minikube version: v1.39.0</code></pre>

<h3>2.2 Install kubectl</h3>

<p>Installed kubectl using Homebrew:</p>

<pre><code>brew install kubectl</code></pre>

<p>Verified the client installation:</p>

<pre><code>kubectl version --client</code></pre>

<p>The client output showed:</p>

<ul>
  <li>Client version: v1.36.1</li>
  <li>Kustomize version: v5.8.1</li>
</ul>

<h2>3. Kubernetes Cluster Configuration</h2>

<h3>3.1 Check Current Kubernetes Context</h3>

<p>Initially, checked the current Kubernetes context:</p>

<pre><code>kubectl config current-context</code></pre>

<p>Output:</p>

<pre><code>error: current-context is not set</code></pre>

<p>Then checked the available contexts:</p>

<pre><code>kubectl config get-contexts</code></pre>

<p>At that point, no contexts were listed.</p>

<p>
  This was before the Minikube cluster was successfully started.
</p>

<h3>3.2 Start Minikube</h3>

<p>Attempted to start the local Kubernetes cluster:</p>

<pre><code>minikube start</code></pre>

<p>The initial attempt failed because Minikube could not use the Docker driver.</p>

<details>
<summary><b>Initial startup error</b></summary>

<pre><code>Unable to pick a default driver.

docker: Not healthy

failed to connect to the docker API at
unix:///Users/vislavathpavani/.docker/run/docker.sock

check if the path is correct and if the daemon is running:
dial unix /Users/vislavathpavani/.docker/run/docker.sock:
connect: no such file or directory</code></pre>

</details>

<h3>3.3 Successful Minikube Startup</h3>

<p>
  After the initial driver issue, Minikube was successfully started.
</p>

<p>
  The exact corrective action was not recorded here, so no specific fix is assumed.
</p>

<h2>4. Verify Kubernetes Cluster</h2>

<p>Once Minikube started successfully, checked the cluster nodes:</p>

<pre><code>kubectl get nodes</code></pre>

<p>Output:</p>

<pre><code>NAME       STATUS   ROLES           AGE     VERSION
minikube   Ready    control-plane   5m28s   v1.37.0</code></pre>

<p>This confirms:</p>

<ul>
  <li>A Kubernetes node named <code>minikube</code> is available.</li>
  <li>The node status is <code>Ready</code>.</li>
  <li>The node has the <code>control-plane</code> role.</li>
  <li>The Kubernetes cluster version is <code>v1.37.0</code>.</li>
</ul>

<h2>5. Kubernetes Concepts Learned So Far</h2>

<table>
  <thead>
    <tr>
      <th>Concept</th>
      <th>Explanation</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Kubernetes</td>
      <td>A container orchestration platform used to manage containerized applications.</td>
    </tr>
    <tr>
      <td>Minikube</td>
      <td>A tool that runs a local Kubernetes cluster for learning and development.</td>
    </tr>
    <tr>
      <td>kubectl</td>
      <td>The command-line tool used to communicate with a Kubernetes cluster.</td>
    </tr>
    <tr>
      <td>Node</td>
      <td>A machine in a Kubernetes cluster that provides resources to run workloads.</td>
    </tr>
    <tr>
      <td>Control Plane</td>
      <td>The Kubernetes component responsible for managing the cluster.</td>
    </tr>
    <tr>
      <td>Cluster Context</td>
      <td>Configuration that identifies the Kubernetes cluster and user kubectl communicates with.</td>
    </tr>
  </tbody>
</table>

<h2>6. Current Implementation Status</h2>

<table>
  <thead>
    <tr>
      <th>Task</th>
      <th>Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Install Minikube</td>
      <td>Completed</td>
    </tr>
    <tr>
      <td>Install kubectl</td>
      <td>Completed</td>
    </tr>
    <tr>
      <td>Start Minikube cluster</td>
      <td>Completed</td>
    </tr>
    <tr>
      <td>Verify Kubernetes node</td>
      <td>Completed – Node is Ready</td>
    </tr>
    <tr>
      <td>Inspect cluster pods</td>
      <td>Pending verification</td>
    </tr>
    <tr>
      <td>Deploy MongoDB</td>
      <td>Not yet verified</td>
    </tr>
    <tr>
      <td>Deploy backend</td>
      <td>Not yet verified</td>
    </tr>
    <tr>
      <td>Deploy frontend</td>
      <td>Not yet verified</td>
    </tr>
    <tr>
      <td>Verify application access through Kubernetes</td>
      <td>Pending</td>
    </tr>
  </tbody>
</table>

<h2>7. Next Steps</h2>

<ul>
  <li>Inspect Kubernetes system and cluster pods.</li>
  <li>Review the MongoDB Deployment and Service YAML manifests.</li>
  <li>Review the backend Deployment and Service YAML manifests.</li>
  <li>Review the frontend Deployment and Service YAML manifests.</li>
  <li>Apply the Kubernetes manifests.</li>
  <li>Verify Pods, Deployments and Services using kubectl.</li>
  <li>Understand how the frontend, backend and database communicate inside Kubernetes.</li>
  <li>Test application access through the local Kubernetes environment.</li>
</ul>

<hr>

<h2>8. Useful Kubernetes Commands</h2>

<details>
<summary><b>Minikube commands</b></summary>

<pre><code># Check Minikube version
minikube version

# Start the local Kubernetes cluster
minikube start

# Check Minikube status
minikube status

# Stop the local cluster
minikube stop</code></pre>

</details>

<details>
<summary><b>kubectl commands</b></summary>

<pre><code># Check kubectl client version
kubectl version --client

# Check current Kubernetes context
kubectl config current-context

# List configured contexts
kubectl config get-contexts

# Display cluster nodes
kubectl get nodes

# Display cluster information
kubectl cluster-info

# Display pods across all namespaces
kubectl get pods -A</code></pre>

<p>
  The commands above are useful for continuing the setup. Only the installation, context checks and node verification described earlier have been confirmed as executed.
</p>

</details>

<hr>

<p align="center">
  <b>Kubernetes implementation is in progress.</b>
</p>

<p align="center">
  Current milestone: Local Minikube cluster successfully started and node verified as Ready.
</p>


<h3>2.8 Final MongoDB Deployment Verification</h3>

<p>
After the MongoDB pod successfully started, the Deployment, Pod and Service resources were verified.
</p>

<p><strong>Command:</strong></p>

<pre><code>kubectl get pods</code></pre>

<pre><code>NAME                       READY   STATUS    RESTARTS   AGE
mongodb-85f8b54d7d-2j78t   1/1     Running   0          25m</code></pre>

<p><strong>Deployment verification:</strong></p>

<pre><code>kubectl get deployments</code></pre>

<pre><code>NAME      READY   UP-TO-DATE   AVAILABLE   AGE
mongodb   1/1     1            1           26m</code></pre>

<p><strong>Service verification:</strong></p>

<pre><code>kubectl get services</code></pre>

<pre><code>NAME         TYPE        CLUSTER-IP       EXTERNAL-IP   PORT(S)     AGE
kubernetes   ClusterIP   10.96.0.1        &lt;none&gt;        443/TCP     46m
mongodb      ClusterIP   10.103.232.208   &lt;none&gt;        27017/TCP   26m</code></pre>

<p><strong>Result:</strong> MongoDB Pod is running, the Deployment has one available replica, and the MongoDB Service is accessible inside the Kubernetes cluster through ClusterIP.</p>

 
<h3>10. Verifying Kubernetes Resources</h3>

<p>After applying the Mongo Express Deployment and Service, verified all Kubernetes resources using the following commands:</p>

<pre><code>kubectl get pods
kubectl get deployments
kubectl get services</code></pre>

<p><b>Pod Status:</b></p>

<pre><code>NAME                             READY   STATUS    RESTARTS
mongo-express-7569944fdc-kvb9m   1/1     Running   0
mongodb-85f8b54d7d-2j78t         1/1     Running   0</code></pre>

<p>Both MongoDB and Mongo Express Pods reached the <code>Running</code> state with <code>1/1</code> containers ready.</p>

<p><b>Deployment Status:</b></p>

<pre><code>NAME            READY   UP-TO-DATE   AVAILABLE
mongo-express   1/1     1            1
mongodb         1/1     1            1</code></pre>

<p><b>Service Status:</b></p>

<pre><code>NAME            TYPE        CLUSTER-IP       PORT(S)
mongo-express   ClusterIP   10.106.0.84      8081/TCP
mongodb         ClusterIP   10.103.232.208   27017/TCP</code></pre>

<h3>11. Accessing Mongo Express Using Port Forwarding</h3>

<p>Since Mongo Express Service is configured with <code>ClusterIP</code>, it is accessible internally within the Kubernetes cluster.</p>

<p>To access the Mongo Express UI from the local machine, used Kubernetes port forwarding:</p>

<pre><code>kubectl port-forward service/mongo-express 8081:8081</code></pre>

<p>Opened the following URL in the browser:</p>

<pre><code>http://localhost:8081</code></pre>

<p>The Mongo Express web interface opened successfully.</p>

<p><b>Understanding Port Forwarding:</b></p>

<ul>
<li>Local port <code>8081</code> forwards traffic to Mongo Express Service port <code>8081</code>.</li>
<li>Mongo Express communicates with MongoDB internally through the MongoDB Service using <code>mongodb:27017</code>.</li>
<li>MongoDB does not require separate port forwarding to be accessed through Mongo Express.</li>
<li>The port-forward command must remain running while accessing the UI.</li>
</ul>

<h3>12. Checking Existing Application Docker Images</h3>

<p>Before deploying the Profile Backend and Frontend in Kubernetes, checked the locally available Docker images:</p>

<pre><code>docker images</code></pre>

<p>The following application images were available:</p>

<pre><code>vislavathpavani5123/profile-backend:66
vislavathpavani5123/profile-frontend:66</code></pre>

<p>These are the existing application images that will be reused for Kubernetes deployment instead of building new images.</p>

<p><b>Next Step:</b> Load the existing backend Docker image into Minikube and configure its Kubernetes Deployment and Service.</p>

<h3>13. Loading Application Docker Images into Minikube</h3>

<p>Loaded the existing Backend and Frontend Docker images into the Minikube environment.</p>

<p><b>Backend Image:</b></p>

<pre><code>minikube image load vislavathpavani5123/profile-backend:66</code></pre>

<p><b>Frontend Image:</b></p>

<pre><code>minikube image load vislavathpavani5123/profile-frontend:66</code></pre>

<p>Verified that both images were available inside Minikube:</p>

<pre><code>minikube image ls | grep profile</code></pre>

<h3>14. Deploying MongoDB in Kubernetes</h3>

<p>Created the MongoDB Deployment using <code>kubernetes/mongodb-deployment.yaml</code>.</p>

<p>Configured the MongoDB container with one replica, container port <code>27017</code>, root username and password through environment variables, and an <code>emptyDir</code> volume mounted at <code>/data/db</code>.</p>

<p>Created <code>kubernetes/mongodb-service.yaml</code> to expose MongoDB internally using a ClusterIP Service on port <code>27017</code>.</p>

<p>Applied both configurations:</p>

<pre><code>kubectl apply -f kubernetes/mongodb-deployment.yaml
kubectl apply -f kubernetes/mongodb-service.yaml</code></pre>

<h3>15. Deploying Mongo Express in Kubernetes</h3>

<p>Created the Mongo Express Deployment using <code>kubernetes/mongo-express-deployment.yaml</code>.</p>

<p>Configured Mongo Express to connect to MongoDB through the Kubernetes Service name:</p>

<pre><code>mongodb://admin:password@mongodb:27017/admin</code></pre>

<p>Created <code>kubernetes/mongo-express-service.yaml</code> with a ClusterIP Service on port <code>8081</code>.</p>

<p>Applied both configurations:</p>

<pre><code>kubectl apply -f kubernetes/mongo-express-deployment.yaml
kubectl apply -f kubernetes/mongo-express-service.yaml</code></pre>

<p>Verified that both MongoDB and Mongo Express Pods were running successfully.</p>

<h3>16. Deploying the Profile Backend in Kubernetes</h3>

<p>Created the Backend Deployment using <code>kubernetes/backend-deployment.yaml</code>.</p>

<p>Configured the Backend container with the existing Docker image, container port <code>8000</code>, and image pull policy <code>IfNotPresent</code>.</p>

<p>Configured the <code>MONGO_URI</code> environment variable to connect to MongoDB through its Kubernetes Service:</p>

<pre><code>mongodb://admin:password@mongodb:27017/admin</code></pre>

<p>Created <code>kubernetes/backend-service.yaml</code> with a ClusterIP Service on port <code>8000</code>.</p>

<p>Applied both configurations:</p>

<pre><code>kubectl apply -f kubernetes/backend-deployment.yaml
kubectl apply -f kubernetes/backend-service.yaml</code></pre>

<h3>17. Deploying the Profile Frontend in Kubernetes</h3>

<p>Before configuring the Frontend Deployment, checked the frontend source code to identify the backend API endpoint.</p>

<pre><code>grep -rn "localhost:8000\|/profile" . --exclude-dir=node_modules --exclude-dir=.git</code></pre>

<p>The React application uses the following backend API endpoint:</p>

<pre><code>http://localhost:8000/profile</code></pre>

<p>Created the Frontend Deployment using <code>kubernetes/frontend-deployment.yaml</code>.</p>

<p>Configured the Frontend container with the existing Docker image, container port <code>3000</code>, image pull policy <code>IfNotPresent</code>, and one replica.</p>

<p>Created <code>kubernetes/frontend-service.yaml</code> with a ClusterIP Service on port <code>3000</code>.</p>

<p>Applied both configurations:</p>

<pre><code>kubectl apply -f kubernetes/frontend-deployment.yaml
kubectl apply -f kubernetes/frontend-service.yaml</code></pre>

<h3>18. Verifying Kubernetes Deployments and Services</h3>

<p>Verified the status of all Pods, Deployments, and Services:</p>

<pre><code>kubectl get pods
kubectl get deployments
kubectl get services</code></pre>

<p>All four application components were running successfully:</p>

<ul>
<li>MongoDB</li>
<li>Mongo Express</li>
<li>Profile Backend</li>
<li>Profile Frontend</li>
</ul>

<p>Each Deployment showed <code>1/1</code> ready.</p>

<h3>19. Accessing the Application Using Port Forwarding</h3>

<p>Since the Frontend and Backend Services use the ClusterIP type, configured port forwarding to access them from the local machine.</p>

<p><b>Frontend:</b></p>

<pre><code>kubectl port-forward service/profile-frontend 3000:3000</code></pre>

<p><b>Backend:</b></p>

<pre><code>kubectl port-forward service/profile-backend 8000:8000</code></pre>

<p>Kept both port-forwarding sessions running in separate terminals.</p>

<p>Accessed the React application through:</p>

<pre><code>http://localhost:3000</code></pre>

<p>The frontend communicates with the backend through:</p>

<pre><code>http://localhost:8000/profile</code></pre>

<p>Successfully accessed the application in the browser and tested updating the profile interest. After refreshing the page, the updated value was still displayed.</p>

<p><b>Note:</b> MongoDB currently uses <code>emptyDir</code> storage. Data remains available during normal page refreshes, but it is not guaranteed to survive MongoDB Pod recreation. PersistentVolumeClaim (PVC) configuration can be introduced to provide persistent storage.</p>

<h3>20. Restarting Minikube and Restoring Kubernetes Connectivity</h3>

<p>When attempting to access the application using port forwarding, encountered a connection error because the Kubernetes API Server was not responding.</p>

<p>Checked the Minikube cluster status:</p>

<pre><code>minikube status</code></pre>

<p>Initially, the cluster showed the following status:</p>

<ul>
<li>Host: Running</li>
<li>Kubelet: Stopped</li>
<li>API Server: Stopped</li>
<li>Kubeconfig: Misconfigured</li>
</ul>

<p>The issue occurred because the kubectl context was pointing to a stale Minikube API Server endpoint.</p>

<p>Updated the Kubernetes context using:</p>

<pre><code>minikube update-context</code></pre>

<p>Started the Minikube cluster to restore the Kubernetes components:</p>

<pre><code>minikube start</code></pre>

<p>Verified the cluster status:</p>

<pre><code>minikube status</code></pre>

<p>After restarting Minikube, all components were running successfully:</p>

<ul>
<li>Host: Running</li>
<li>Kubelet: Running</li>
<li>API Server: Running</li>
<li>Kubeconfig: Configured</li>
</ul>

<p><b>Key Takeaway:</b> When Minikube is stopped or its Kubernetes API Server is unavailable, start the cluster using <code>minikube start</code> and verify its status before running kubectl commands such as port forwarding.</p>

<h3>21. Planned Kubernetes Enhancements</h3>

<p>After deploying the Profile Application using Kubernetes Deployments and Services, the next phase focuses on strengthening the application deployment with additional Kubernetes capabilities.</p>

<p>The following functionalities will be implemented to improve storage management, configuration handling, application health monitoring, resource management, networking, and scalability.</p>

<h4>Planned Functionalities</h4>

<ol>
<li>
<b>PersistentVolume and PersistentVolumeClaim (PV and PVC)</b>
<p>Configure persistent storage for MongoDB so that application data can be retained when Pods are recreated.</p>
</li>
<li>
<b>ConfigMaps and Secrets</b>
<p>Separate application configuration from Deployment manifests and manage sensitive values such as database credentials using Kubernetes Secrets.</p>
</li>
<li>
<b>Liveness and Readiness Probes</b>
<p>Configure health checks to monitor application health and determine when containers are ready to receive traffic.</p>
</li>
<li>
<b>Resource Requests and Limits</b>
<p>Define CPU and memory requests and limits to manage container resource allocation.</p>
</li>
<li>
<b>Ingress</b>
<p>Configure external HTTP access and routing to application Services using an Ingress Controller.</p>
</li>
<li>
<b>Scaling and Self-Healing</b>
<p>Practise scaling application replicas and verify how Kubernetes maintains the desired number of running Pods when a Pod becomes unavailable.</p>
</li>
</ol>

<p><b>Objective:</b> Extend the existing Kubernetes deployment with practical cluster-management capabilities and prepare the application for automated deployment through Jenkins CI/CD integration.</p>

<h3>22. Configuring PersistentVolume and PersistentVolumeClaim for MongoDB</h3>

<p>
  Initially, MongoDB was configured with an <code>emptyDir</code> volume to store database files inside the Kubernetes Pod. However, <code>emptyDir</code> storage is temporary and its data is lost when the Pod is deleted and recreated.
</p>

<p>
  To ensure database data persists even when MongoDB Pods are recreated, Kubernetes PersistentVolume (PV) and PersistentVolumeClaim (PVC) were implemented.
</p>

<h4>1. Checking Existing Kubernetes Storage Resources</h4>

<p>
  Before configuring persistent storage, checked the existing Pods, PersistentVolumes, PersistentVolumeClaims, and StorageClasses.
</p>

<pre><code>kubectl get pods
kubectl get pvc
kubectl get pv
kubectl get storageclass</code></pre>

<p>Initially, no PersistentVolumes or PersistentVolumeClaims were available. Minikube provided the following default StorageClass:</p>

<pre><code>NAME       PROVISIONER
standard   k8s.io/minikube-hostpath</code></pre>

<p>
  The default <code>standard</code> StorageClass was selected for dynamic volume provisioning.
</p>

<h4>2. Creating a PersistentVolumeClaim</h4>

<p>
  Created a new YAML file named <code>mongodb-pvc.yaml</code> inside the <code>kubernetes/</code> directory.
</p>

<p>Configuration:</p>

<pre><code>apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: mongodb-pvc
spec:
  accessModes:
    - ReadWriteOnce
  storageClassName: standard
  resources:
    requests:
      storage: 1Gi</code></pre>

<p><b>Configuration details:</b></p>

<ul>
  <li><b>kind: PersistentVolumeClaim:</b> Defines a request for persistent storage.</li>
  <li><b>ReadWriteOnce:</b> Allows the volume to be mounted as read-write by a single node.</li>
  <li><b>storageClassName: standard:</b> Uses Minikube's default StorageClass.</li>
  <li><b>storage: 1Gi:</b> Requests 1 GiB of storage.</li>
</ul>

<p>Applied the PVC configuration:</p>

<pre><code>kubectl apply -f kubernetes/mongodb-pvc.yaml</code></pre>

<h4>3. Verifying PersistentVolume and PersistentVolumeClaim</h4>

<p>Verified the storage resources using:</p>

<pre><code>kubectl get pvc
kubectl get pv</code></pre>

<p>
  The PVC successfully reached the <code>Bound</code> status. Kubernetes automatically provisioned a corresponding PersistentVolume through the Minikube StorageClass.
</p>

<p><b>Verified configuration:</b></p>

<ul>
  <li>PVC Name: <code>mongodb-pvc</code></li>
  <li>PVC Status: <code>Bound</code></li>
  <li>Storage Capacity: <code>1Gi</code></li>
  <li>Access Mode: <code>ReadWriteOnce</code></li>
  <li>StorageClass: <code>standard</code></li>
  <li>PV Status: <code>Bound</code></li>
</ul>

<h4>4. Updating the MongoDB Deployment</h4>

<p>
  Initially, the MongoDB Deployment used an <code>emptyDir</code> volume mounted at <code>/data/db</code>.
</p>

<p>Previous storage configuration:</p>

<pre><code>volumes:
  - name: mongo-data
    emptyDir: {}</code></pre>

<p>
  Updated the file <code>kubernetes/mongodb-deployment.yaml</code> to use the newly created PVC instead of temporary storage.
</p>

<p>Updated storage configuration:</p>

<pre><code>volumeMounts:
  - name: mongo-data
    mountPath: /data/db

volumes:
  - name: mongo-data
    # emptyDir: {}
    persistentVolumeClaim:
      claimName: mongodb-pvc</code></pre>

<p>
  The existing volume mount path remained unchanged. Only the volume source was modified to reference <code>mongodb-pvc</code>.
</p>

<h4>5. Applying the Updated MongoDB Deployment</h4>

<p>Applied the modified Deployment configuration:</p>

<pre><code>kubectl apply -f kubernetes/mongodb-deployment.yaml</code></pre>

<p>
  Kubernetes updated the MongoDB Deployment and recreated its Pod with the PVC attached.
</p>

<p>Verified the running Pods and PVC:</p>

<pre><code>kubectl get pods
kubectl get pvc</code></pre>

<p>
  The new MongoDB Pod reached <code>1/1 Running</code>, and the PVC remained in <code>Bound</code> status.
</p>

<h4>6. Verifying Application Functionality</h4>

<p>
  Accessed the existing Profile Application through the frontend running at:
</p>

<pre><code>http://localhost:3000</code></pre>

<p>
  Updated the profile interest through the application UI and refreshed the browser to confirm that the application continued to save and retrieve profile data successfully.
</p>

<h4>7. Testing MongoDB Pod Recreation</h4>

<p>
  To verify whether persistent storage was working correctly, the existing MongoDB Pod was deliberately deleted. This was a controlled test to verify that the data was not dependent on the lifecycle of the original Pod.
</p>

<p>Identified the MongoDB Pod:</p>

<pre><code>kubectl get pods</code></pre>

<p>Deleted the original MongoDB Pod:</p>

<pre><code>kubectl delete pod mongodb-5dc854fbd-szms2</code></pre>

<p>
  Since the MongoDB Deployment was configured with <code>replicas: 1</code>, Kubernetes automatically created a replacement Pod to maintain the desired state.
</p>

<p>Verified the replacement Pod:</p>

<pre><code>kubectl get pods</code></pre>

<p>
  The replacement MongoDB Pod <code>mongodb-5dc854fbd-vsnhk</code> reached <code>1/1 Running</code> status.
</p>

<h4>8. Verifying Data Persistence After Pod Recreation</h4>

<p>
  Opened the Profile Application again and refreshed the browser to verify the previously updated profile interest.
</p>

<p>
  The previously saved profile data was still available after the MongoDB Pod was deleted and recreated.
</p>

<p>
  This confirmed that MongoDB was successfully using the PersistentVolumeClaim-backed storage instead of temporary Pod storage.
</p>

<h4>9. Key Takeaways</h4>

<ul>
  <li>Understood the difference between PersistentVolume and PersistentVolumeClaim.</li>
  <li>Configured dynamic volume provisioning using Minikube's default StorageClass.</li>
  <li>Integrated a PVC with the MongoDB Deployment.</li>
  <li>Replaced temporary <code>emptyDir</code> storage with persistent storage.</li>
  <li>Verified automatic MongoDB Pod recreation through the Deployment controller.</li>
  <li>Successfully tested data persistence after Pod recreation.</li>
</ul>

<p>
  <b>Result:</b> MongoDB persistent storage was successfully configured and tested. Application data remained available after the original MongoDB Pod was deleted and a replacement Pod was created.
</p>

<p>
  <b>Next Step:</b> Configure Kubernetes ConfigMaps and Secrets to separate application configuration from Deployment manifests and manage sensitive credentials more securely.
</p>

<h3>23. ConfigMaps and Secrets</h3>

<p>Kubernetes ConfigMaps and Secrets are used to separate application configuration and sensitive credentials from Deployment YAML files.</p>

<p>In this project:</p>

<ul>
<li><b>ConfigMap:</b> Stores MongoDB connection details such as host, port, and database name.</li>
<li><b>Secret:</b> Stores MongoDB username and password.</li>
</ul>

<h4>23.1 Create MongoDB ConfigMap</h4>

<p>Created <code>kubernetes/mongodb-configmap.yaml</code> to store MongoDB connection details.</p>

<pre lang="yaml"><code>apiVersion: v1
kind: ConfigMap
metadata:
  name: mongodb-config
data:
  MONGO_HOST: "mongodb"
  MONGO_PORT: "27017"
  MONGO_DATABASE: "admin"</code></pre>

<p><b>Apply the ConfigMap:</b></p>

<pre lang="bash"><code>kubectl apply -f kubernetes/mongodb-configmap.yaml</code></pre>

<p><b>Verify the ConfigMap:</b></p>

<pre lang="bash"><code>kubectl get configmaps
kubectl describe configmap mongodb-config</code></pre>

<p>The ConfigMap was successfully created with three configuration values.</p>

<h4>23.2 Create MongoDB Secret</h4>

<p>Created a Kubernetes Secret named <code>mongodb-secret</code> to store MongoDB authentication credentials.</p>

<p><b>Create the Secret:</b></p>

<pre lang="bash"><code>kubectl create secret generic mongodb-secret \
  --from-literal=MONGO_USERNAME=&lt;username&gt; \
  --from-literal=MONGO_PASSWORD=&lt;password&gt;</code></pre>

<p>The placeholders above represent the existing MongoDB credentials used in the local environment. The actual credentials should not be committed to a public GitHub repository.</p>

<p><b>Verify the Secret:</b></p>

<pre lang="bash"><code>kubectl get secrets</code></pre>

<p>The Secret was successfully created with two data entries:</p>

<ul>
<li><code>MONGO_USERNAME</code></li>
<li><code>MONGO_PASSWORD</code></li>
</ul>

<p>Kubernetes Secrets are base64-encoded by default. Base64 encoding alone does not provide encryption.</p>

<h4>23.3 Update MongoDB Deployment</h4>

<p>Updated <code>kubernetes/mongodb-deployment.yaml</code> to retrieve MongoDB root credentials from the Kubernetes Secret instead of hardcoding them in the Deployment.</p>

<p><b>Updated environment variables:</b></p>

<pre lang="yaml"><code>env:
  - name: MONGO_INITDB_ROOT_USERNAME
    valueFrom:
      secretKeyRef:
        name: mongodb-secret
        key: MONGO_USERNAME

  - name: MONGO_INITDB_ROOT_PASSWORD
    valueFrom:
      secretKeyRef:
        name: mongodb-secret
        key: MONGO_PASSWORD</code></pre>

<p>The <code>secretKeyRef</code> field references the Secret name and the corresponding key containing each credential.</p>

<p><b>Apply the updated Deployment:</b></p>

<pre lang="bash"><code>kubectl apply -f kubernetes/mongodb-deployment.yaml</code></pre>

<p><b>Verify the Pods and PVC:</b></p>

<pre lang="bash"><code>kubectl get pods
kubectl get pvc</code></pre>

<p>The updated MongoDB Pod reached <code>1/1 Running</code>, and the existing MongoDB PVC remained in the <code>Bound</code> state.</p>

<h4>23.4 Update Backend Deployment</h4>

<p>Updated <code>kubernetes/backend-deployment.yaml</code> to retrieve MongoDB connection details from the ConfigMap and authentication credentials from the Secret.</p>

<p><b>ConfigMap references:</b></p>

<pre lang="yaml"><code>- name: MONGO_HOST
  valueFrom:
    configMapKeyRef:
      name: mongodb-config
      key: MONGO_HOST

- name: MONGO_PORT
  valueFrom:
    configMapKeyRef:
      name: mongodb-config
      key: MONGO_PORT

- name: MONGO_DATABASE
  valueFrom:
    configMapKeyRef:
      name: mongodb-config
      key: MONGO_DATABASE</code></pre>

<p><b>Secret references:</b></p>

<pre lang="yaml"><code>- name: MONGO_USERNAME
  valueFrom:
    secretKeyRef:
      name: mongodb-secret
      key: MONGO_USERNAME

- name: MONGO_PASSWORD
  valueFrom:
    secretKeyRef:
      name: mongodb-secret
      key: MONGO_PASSWORD</code></pre>

<p><b>Construct MongoDB connection URI:</b></p>

<pre lang="yaml"><code>- name: MONGO_URI
  value: "mongodb://$(MONGO_USERNAME):$(MONGO_PASSWORD)@$(MONGO_HOST):$(MONGO_PORT)/$(MONGO_DATABASE)"</code></pre>

<p>Kubernetes expands the previously defined environment variables when constructing the MongoDB connection URI.</p>

<p><b>Apply the updated Backend Deployment:</b></p>

<pre lang="bash"><code>kubectl apply -f kubernetes/backend-deployment.yaml</code></pre>

<p><b>Verify the Pods:</b></p>

<pre lang="bash"><code>kubectl get pods</code></pre>

<p>Kubernetes created a new Backend Pod using the updated environment configuration and terminated the previous Pod.</p>

<h4>23.5 Application Verification</h4>

<p>After applying the ConfigMap and Secret changes, verified the application through the frontend.</p>

<ol>
<li>Opened the application at <code>http://localhost:3000</code>.</li>
<li>Verified that the existing profile data loaded successfully.</li>
<li>Updated an interest through the frontend.</li>
<li>Confirmed that the updated data was displayed successfully.</li>
</ol>

<p>The application continued to work successfully after the configuration changes.</p>

<h4>23.6 Key Takeaways</h4>

<ul>
<li>ConfigMaps separate non-sensitive configuration from application Deployment files.</li>
<li>Secrets provide a dedicated Kubernetes resource for sensitive credentials.</li>
<li><code>configMapKeyRef</code> retrieves individual configuration values from a ConfigMap.</li>
<li><code>secretKeyRef</code> retrieves individual credentials from a Secret.</li>
<li>Deployments can consume ConfigMaps and Secrets through environment variables.</li>
</ul>

<p><b>Outcome:</b> Successfully implemented Kubernetes ConfigMaps and Secrets for MongoDB and the Profile Backend, reducing hardcoded configuration and credentials in the Deployment manifests.</p>

<h2>Liveness and Readiness Probes in Kubernetes</h2>

<h3>1. Introduction</h3>
<p>Kubernetes provides Liveness and Readiness Probes to monitor the health and availability of application containers.</p>
<p>In this project, probes were implemented for MongoDB, Profile Backend, and Profile Frontend. Mongo Express was intentionally left without probes after troubleshooting an authentication-related issue.</p>

<h3>2. Understanding Liveness and Readiness Probes</h3>
<table>
  <thead>
    <tr>
      <th>Probe</th>
      <th>Purpose</th>
      <th>Kubernetes Behaviour</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Liveness Probe</strong></td>
      <td>Checks whether the container is functioning.</td>
      <td>Restarts the container after repeated probe failures.</td>
    </tr>
    <tr>
      <td><strong>Readiness Probe</strong></td>
      <td>Checks whether the application is ready to receive traffic.</td>
      <td>Removes the Pod from the Service's available endpoints until it becomes ready again. It does not restart the container.</td>
    </tr>
  </tbody>
</table>

<h3>3. Backend Health Check Implementation</h3>
<p>The backend is a Node.js application built using Express and connected to MongoDB.</p>
<p>Initially, the Express server started only after establishing a MongoDB connection. This meant that if MongoDB was unavailable, the backend HTTP server would not start.</p>

<h4>Step 1: Start Express independently of MongoDB</h4>
<p>The startup sequence was modified so that the Express server starts independently, while the MongoDB connection is initiated afterwards.</p>
<pre><code>// Connect to MongoDB
async function connectDB() {
  try {
    await client.connect();

    // Mark MongoDB as connected for Kubernetes Readiness Probe
    // isDBConnected = true;

    const db = client.db("user-account");
    usersCollection = db.collection("users");

  } catch (error) {
    // Mark MongoDB as disconnected if the connection fails
    // isDBConnected = false;

    console.error("MongoDB Connection Failed:", error);
  }
}

// Start the Express server independently of MongoDB connection
app.listen(8000, () =&gt; {
  console.log("Server running on port 8000");
});

// Initiate MongoDB connection after starting the Express server
connectDB();</code></pre>
<p>The previous <code>isDBConnected</code> flag-based implementation was retained as commented-out code for reference.</p>

<h4>Step 2: Implement separate health endpoints</h4>
<p><strong>Liveness Endpoint</strong></p>
<pre><code>// Liveness endpoint: Check whether the Node.js backend process is alive
app.get("/health/live", (req, res) =&gt; {
  res.status(200).json({ status: "UP" });
});</code></pre>
<p>This endpoint returns HTTP 200 when the Express application responds successfully.</p>

<p><strong>Readiness Endpoint</strong></p>
<pre><code>// Readiness endpoint: Check whether MongoDB is available to the backend
app.get("/health/ready", async (req, res) =&gt; {
  try {
    // Send a ping command to MongoDB to verify connectivity
    await client.db("admin").command({ ping: 1 });

    // Return HTTP 200 when MongoDB is reachable
    res.status(200).json({ status: "READY" });
  } catch (error) {
    // Return HTTP 503 when MongoDB is unavailable
    res.status(503).json({ status: "NOT READY" });
  }
});</code></pre>
<p>The readiness endpoint checks MongoDB connectivity using a ping command.</p>
<ul>
  <li>HTTP 200 – MongoDB is reachable.</li>
  <li>HTTP 503 – MongoDB is unavailable.</li>
</ul>
<p>The previous combined <code>/health</code> endpoint using <code>isDBConnected</code> was retained as commented-out code. Separate endpoints were introduced for liveness and readiness checks.</p>

<h3>4. MongoDB Connection Through Environment Variables</h3>
<p>Initially, the MongoDB connection URI was hardcoded in <code>backend/server.js</code>. It was changed to retrieve the connection string from an environment variable.</p>
<pre><code>// MongoDB Connection string from environment variables
const uri = process.env.MONGO_URI;</code></pre>
<p>This allows the same backend application to work with Docker Compose and Kubernetes.</p>
<ul>
  <li><strong>Docker Compose:</strong> Supplies <code>MONGO_URI</code> through the backend service environment configuration.</li>
  <li><strong>Kubernetes:</strong> Supplies MongoDB host, port, and database through a ConfigMap, and credentials through a Secret. The backend Deployment constructs <code>MONGO_URI</code> from these values.</li>
</ul>

<h3>5. Validate Backend JavaScript Syntax</h3>
<p>Before building the updated Docker image, the backend JavaScript syntax was checked.</p>
<pre><code>node --check backend/server.js</code></pre>
<p>The command completed without any output, confirming that no JavaScript syntax errors were detected.</p>

<h3>6. Build Updated Docker Images Using Jenkins</h3>
<p>After implementing the health endpoints and updating the MongoDB connection URI, Jenkins Build 68 was executed to build and push updated Docker images.</p>
<table>
  <thead>
    <tr>
      <th>Component</th>
      <th>Docker Image</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Profile Backend</td>
      <td><code>vislavathpavani5123/profile-backend:68</code></td>
    </tr>
    <tr>
      <td>Profile Frontend</td>
      <td><code>vislavathpavani5123/profile-frontend:68</code></td>
    </tr>
  </tbody>
</table>
<p>The image tags were updated in the following Kubernetes Deployment files:</p>
<ul>
  <li><code>kubernetes/backend-deployment.yaml</code></li>
  <li><code>kubernetes/frontend-deployment.yaml</code></li>
</ul>
<p>The updated deployments were applied to Minikube.</p>
<pre><code>kubectl apply -f kubernetes/backend-deployment.yaml
kubectl apply -f kubernetes/frontend-deployment.yaml</code></pre>

<h3>7. Verify Backend Health Endpoints</h3>
<p>Port forwarding was used to access the backend service from the local machine.</p>
<pre><code>kubectl port-forward service/profile-backend 8000:8000</code></pre>
<p><strong>Test Liveness:</strong></p>
<pre><code>curl http://localhost:8000/health/live</code></pre>
<p>Expected response:</p>
<pre><code>{
  "status": "UP"
}</code></pre>
<p><strong>Test Readiness:</strong></p>
<pre><code>curl http://localhost:8000/health/ready</code></pre>
<p>Expected response:</p>
<pre><code>{
  "status": "READY"
}</code></pre>
<p>Both endpoints returned the expected responses.</p>

<h3>8. Configure Backend Liveness and Readiness Probes</h3>
<p>The following configuration was added to the backend container in <code>kubernetes/backend-deployment.yaml</code>.</p>
<pre><code># Liveness Probe: Restart the container if the backend becomes unhealthy
livenessProbe:
  httpGet:
    path: /health/live
    port: 8000
  initialDelaySeconds: 15
  periodSeconds: 10

# Readiness Probe: Stop sending traffic if MongoDB is unavailable
readinessProbe:
  httpGet:
    path: /health/ready
    port: 8000
  initialDelaySeconds: 10
  periodSeconds: 5</code></pre>
<p>Apply the updated Deployment:</p>
<pre><code>kubectl apply -f kubernetes/backend-deployment.yaml</code></pre>
<p>The backend Pod was inspected using:</p>
<pre><code>kubectl describe pod &lt;backend-pod-name&gt;</code></pre>
<p>Verification confirmed that both probes were configured, the Pod was Ready, and its restart count was zero.</p>

<h3>9. Configure Frontend Liveness and Readiness Probes</h3>
<p>The frontend application runs on port 3000. Both probes were configured to check the root endpoint (<code>/</code>).</p>
<pre><code># Liveness Probe: Check whether the frontend web server is responding
livenessProbe:
  httpGet:
    path: /
    port: 3000
  initialDelaySeconds: 15
  periodSeconds: 10

# Readiness Probe: Check whether the frontend can serve HTTP requests
readinessProbe:
  httpGet:
    path: /
    port: 3000
  initialDelaySeconds: 10
  periodSeconds: 5</code></pre>
<p>Apply the updated Deployment:</p>
<pre><code>kubectl apply -f kubernetes/frontend-deployment.yaml</code></pre>
<p>The frontend Pod was inspected using:</p>
<pre><code>kubectl describe pod &lt;frontend-pod-name&gt;</code></pre>
<p>Verification confirmed that both probes were configured, the Pod was Ready, and its restart count was zero.</p>
<p><strong>Note:</strong> The frontend probes verify that the frontend web server responds successfully. They do not verify backend or MongoDB connectivity.</p>

<h3>10. Configure MongoDB Liveness and Readiness Probes</h3>
<p>MongoDB runs on port 27017. TCP socket probes were configured to check whether MongoDB accepts connections on this port.</p>
<pre><code># Liveness Probe: Restart MongoDB if it stops accepting connections
livenessProbe:
  tcpSocket:
    port: 27017
  initialDelaySeconds: 15
  periodSeconds: 10

# Readiness Probe: Stop sending traffic if MongoDB is not accepting connections
readinessProbe:
  tcpSocket:
    port: 27017
  initialDelaySeconds: 10
  periodSeconds: 5</code></pre>
<p>Apply the updated Deployment:</p>
<pre><code>kubectl apply -f kubernetes/mongodb-deployment.yaml</code></pre>

<h4>MongoDB PVC and Deployment Rollout Issue</h4>
<p>During the MongoDB Deployment update, the default RollingUpdate strategy temporarily created two MongoDB Pods. Both Pods attempted to access the same persistent volume mounted at <code>/data/db</code>.</p>
<p>The new MongoDB container failed with the following error:</p>
<pre><code>DBPathInUse: Unable to lock the lock file: /data/db/mongod.lock
Another mongod instance is already running on the /data/db directory</code></pre>
<p>This occurred because the old MongoDB container was still using the persistent data directory when the new container attempted to start.</p>

<h4>Solution: Use the Recreate Deployment Strategy</h4>
<p>The following strategy was added under the MongoDB Deployment's <code>spec</code> section.</p>
<pre><code># Recreate strategy: Stop the old MongoDB Pod before creating a new one
strategy:
  type: Recreate</code></pre>
<p>The Recreate strategy terminates the existing Pod before creating its replacement, preventing two MongoDB instances from accessing the same persistent data directory simultaneously.</p>
<p>The Deployment was applied again:</p>
<pre><code>kubectl apply -f kubernetes/mongodb-deployment.yaml</code></pre>
<p>After the rollout, the MongoDB Pod became healthy. Its liveness and readiness probes were verified using:</p>
<pre><code>kubectl describe pod &lt;mongodb-pod-name&gt;</code></pre>
<p><strong>Important:</strong> TCP probes verify that MongoDB accepts TCP connections on port 27017. They do not independently verify database authentication or query execution. The Recreate strategy also introduces a short period of downtime while MongoDB is being replaced.</p>

<h3>11. Mongo Express: Why Probes Were Not Configured</h3>
<p>Mongo Express is a web-based administrative interface for MongoDB and runs on port 8081.</p>
<p>Initially, HTTP liveness and readiness probes were configured using the root endpoint (<code>/</code>).</p>
<pre><code>livenessProbe:
  httpGet:
    path: /
    port: 8081

readinessProbe:
  httpGet:
    path: /
    port: 8081</code></pre>
<p>However, both probes repeatedly failed with HTTP 401 Unauthorized.</p>
<pre><code>Liveness probe failed: HTTP probe failed with statuscode: 401
Readiness probe failed: HTTP probe failed with statuscode: 401</code></pre>
<p>The Mongo Express application logs confirmed that its web interface uses Basic Authentication.</p>
<pre><code>Welcome to mongo-express 1.0.2
Mongo Express server listening at http://0.0.0.0:8081
basicAuth credentials are "admin:pass"</code></pre>
<p>Since Kubernetes HTTP probes accessed the root endpoint without authentication, Mongo Express returned HTTP 401.</p>
<p>This resulted in the following behaviour:</p>
<ol>
  <li>The readiness probe failed, and the Pod was marked NotReady.</li>
  <li>The liveness probe repeatedly failed.</li>
  <li>Kubernetes restarted the Mongo Express container.</li>
  <li>The new Pod eventually entered <code>CrashLoopBackOff</code>.</li>
</ol>
<p><strong>Decision:</strong> The unsuccessful probe configurations were removed from the Mongo Express Deployment. Mongo Express was left without liveness and readiness probes because a suitable unauthenticated health endpoint had not been established.</p>
<p>This does not prevent Kubernetes from running or managing the Mongo Express container.</p>

<h3>12. Final Verification</h3>
<p>After configuring probes for MongoDB, Profile Backend, and Profile Frontend, and removing the unsuccessful Mongo Express probes, all four application Pods were verified.</p>
<pre><code>kubectl get pods</code></pre>
<p>Final observed output:</p>
<pre><code>NAME                                READY   STATUS    RESTARTS
mongo-express-7569944fdc-kvb9m      1/1     Running   3
mongodb-bc7c8f74-6qntz              1/1     Running   6
profile-backend-697bfddfc5-2zrjv    1/1     Running   0
profile-frontend-5fcbb6d99b-qtmkc   1/1     Running   0</code></pre>
<table>
  <thead>
    <tr>
      <th>Component</th>
      <th>Liveness Probe</th>
      <th>Readiness Probe</th>
      <th>Verification</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>MongoDB</td>
      <td>TCP port 27017</td>
      <td>TCP port 27017</td>
      <td>Passed</td>
    </tr>
    <tr>
      <td>Profile Backend</td>
      <td><code>/health/live</code></td>
      <td><code>/health/ready</code></td>
      <td>Passed</td>
    </tr>
    <tr>
      <td>Profile Frontend</td>
      <td><code>/</code> on port 3000</td>
      <td><code>/</code> on port 3000</td>
      <td>Passed</td>
    </tr>
    <tr>
      <td>Mongo Express</td>
      <td>Not configured</td>
      <td>Not configured</td>
      <td>Running without probes</td>
    </tr>
  </tbody>
</table>

<h3>13. Key Learnings</h3>
<ul>
  <li>Difference between liveness and readiness probes.</li>
  <li>How Kubernetes restarts containers after repeated liveness probe failures.</li>
  <li>How readiness probes control whether Pods receive Service traffic.</li>
  <li>Implementing application-level HTTP health endpoints in Node.js and Express.</li>
  <li>Checking MongoDB connectivity using a ping command.</li>
  <li>Configuring HTTP and TCP socket probes.</li>
  <li>Using ConfigMaps and Secrets for application configuration.</li>
  <li>Understanding how persistent volumes affect MongoDB Pod replacement.</li>
  <li>Troubleshooting failed probes using <code>kubectl describe pod</code> and <code>kubectl logs</code>.</li>
  <li>Understanding why authentication-protected endpoints may not be suitable for unauthenticated HTTP probes.</li>
</ul>
<p>With these changes, liveness and readiness checks were successfully implemented and verified for MongoDB, Profile Backend, and Profile Frontend.</p>
