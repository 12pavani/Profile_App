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

## Kubernetes Extension (In Progress)

The next phase is to run this app on a local Kubernetes cluster using <b>Minikube</b> and <b>kubectl</b>, to learn Deployments, Services, networking, scaling and persistent storage.

```bash
minikube start
kubectl cluster-info
kubectl get nodes
```

### Progress

- [ ] MongoDB Deployment and Service
- [ ] Backend Deployment and Service
- [ ] Frontend Deployment and Service
- [ ] Persistent storage
- [ ] Scaling

<details>
<summary><b>Manifests</b></summary>
<br>

<i>To be added.</i>

</details>

<details>
<summary><b>Deployment steps</b></summary>
<br>

<i>To be added.</i>

</details>

<details>
<summary><b>Kubernetes troubleshooting and interview notes</b></summary>

\<a name="kubernetes">\</a>

## Kubernetes Extension (In Progress)

The next phase is to run this application on a local Kubernetes cluster using **Minikube** and **kubectl**.

The objective is to understand how Kubernetes manages containerized applications through Deployments, Services, networking, scaling, and persistent storage.

### Introduction to Kubernetes

Kubernetes is an open-source container orchestration platform used to automate the deployment, scaling, and management of containerized applications.

While Docker is used to build and run containers, Kubernetes manages containerized applications across a cluster. It provides capabilities such as automated scheduling, scaling, service discovery, and self-healing.

### Local Kubernetes Environment

For hands-on learning, Minikube is used to create a local Kubernetes cluster on the development machine.

The following tools are used:

\<table>   \<thead>     \<tr>\<th>Tool\</th>\<th>Purpose\</th>\</tr>   \</thead>   \<tbody>     \<tr>\<td>\<b>Minikube\</b>\</td>\<td>Creates and manages a local Kubernetes cluster.\</td>\</tr>     \<tr>\<td>\<b>kubectl\</b>\</td>\<td>Command-line tool used to communicate with and manage Kubernetes resources.\</td>\</tr>     \<tr>\<td>\<b>Docker\</b>\</td>\<td>Provides the container runtime environment for the Minikube Docker driver.\</td>\</tr>   \</tbody> \</table>

### 1. Install Minikube

Minikube was installed using Homebrew on macOS.

```bash
brew install minikube
```

Verify the installation:

```bash
minikube version
```

**Installed version:** `v1.39.0`

### 2. Install kubectl

kubectl was installed using Homebrew.

```bash
brew install kubectl
```

Verify the client installation:

```bash
kubectl version --client
```

kubectl is used to interact with the Kubernetes API server and manage resources such as Pods, Deployments, and Services.

### 3. Check Kubernetes Context

A Kubernetes context identifies the cluster, user, and namespace that kubectl uses when communicating with a Kubernetes cluster.

Check the current context:

```bash
kubectl config current-context
```

List the available contexts:

```bash
kubectl config get-contexts
```

At this stage, no current context was configured because a Kubernetes cluster had not yet been started successfully.

### 4. Start the Minikube Cluster

Attempted to start the local Kubernetes cluster using:

```bash
minikube start
```

Minikube attempted to use the Docker driver but could not connect to the Docker daemon because the Docker socket was unavailable.

**Error encountered:**

```text
failed to connect to the docker API
dial unix .../.docker/run/docker.sock:
connect: no such file or directory
```

**Current status:** Minikube cluster startup is pending until Docker daemon connectivity is resolved.

### Current Progress

- [x] Installed Minikube.
- [x] Verified Minikube installation.
- [x] Installed kubectl.
- [x] Verified kubectl client installation.
- [x] Checked Kubernetes context configuration.
- [ ] Resolve Docker daemon connectivity.
- [ ] Start the Minikube cluster.
- [ ] Verify cluster connectivity using kubectl.
- [ ] Explore Kubernetes nodes, Pods, Deployments, and Services.
- [ ] Deploy the application using Kubernetes.

\<details>
\<summary>\<b>Manifests\</b>\</summary>

\<br>

The Kubernetes manifest files will be documented here as we configure and understand each resource.

\</details>

\<details> \<summary>\<b>Deployment steps\</b>\</summary>

\<br>

\<i>To be added as the Kubernetes deployment progresses.\</i>

\</details>

\<details> \<summary>\<b>Kubernetes troubleshooting and interview notes\</b>\</summary>

\<br>

\<i>To be added as we explore Kubernetes concepts and resolve issues.\</i>

\</details>

<br>

<i>To be added.</i>

</details>
