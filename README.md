---

\<h2>Kubernetes Deployment and Container Orchestration\</h2>

\<p>   This section extends the existing Docker-based Profile Application by introducing Kubernetes for container orchestration. \</p>

\<p>
&#x20; The objective is to understand how Kubernetes manages containerized applications, including deployments, services, networking, scaling and persistent storage.
\</p>

\<h3>1. Project Structure\</h3>

\<p>   A separate \<code>kubernetes/\</code> directory is maintained to organize Kubernetes configuration files independently from the frontend and backend application code. \</p>

\<pre> Profile_App/ │ ├── frontend/ ├── backend/ ├── ScreenShots/ │ ├── kubernetes/ │   ├── mongodb-deployment.yaml │   ├── mongodb-service.yaml │   ├── backend-deployment.yaml │   ├── backend-service.yaml │   ├── frontend-deployment.yaml │   └── frontend-service.yaml │ ├── docker-compose.yaml └── README.md \</pre>

\<h3>2. Kubernetes Environment Setup\</h3>

\<p>
&#x20; The project uses Minikube to run a local Kubernetes cluster and kubectl to interact with and manage Kubernetes resources.
\</p>

\<ul>
&#x20; \<li>\<strong>Minikube:\</strong> Runs a local Kubernetes cluster for development and learning.\</li>
&#x20; \<li>\<strong>kubectl:\</strong> Command-line tool used to create, inspect and manage Kubernetes resources.\</li>
\</ul>

\<h4>Verify Minikube Installation\</h4>

\<pre> minikube version \</pre>

\<h4>Verify kubectl Installation\</h4>

\<pre>
kubectl version --client
\</pre>

\<h4>Start the Local Kubernetes Cluster\</h4>

\<pre>
minikube start
\</pre>

\<h4>Verify Cluster Status\</h4>

\<pre>
kubectl cluster-info
kubectl get nodes
\</pre>

\<p>
&#x20; These commands help verify that the local Kubernetes cluster is running and accessible.
\</p>

---

