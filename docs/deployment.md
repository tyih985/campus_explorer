# CI/CD: Jenkins + minikube

On every run, the [`Jenkinsfile`](../Jenkinsfile) does:

1. **Test**: builds each Dockerfile's `test` stage (backend: type-check + mocha suite; frontend: ESLint + type-check).
2. **Build**: builds the backend and frontend images, tagged `sha-<commit>` and `latest`.
3. **Push**: pushes both tags to GHCR (`ghcr.io/tyih985/campus_explorer-{backend,frontend}`).
4. **Deploy**: points [`k8s/kustomization.yaml`](../k8s/kustomization.yaml) at the new `sha-<commit>` tag, runs `kubectl apply -k`, and waits for both rollouts to finish (the stage fails if they don't).

Everything runs locally:

```
Docker Desktop
├── minikube container (Kubernetes)  ── "minikube" network ──┐
└── Jenkins container (ci/jenkins) ── /var/run/docker.sock   │
        ├── docker build / push  → host Docker daemon → GHCR │
        └── kubectl apply        → https://<minikube ip>:8443 ┘
```

The Jenkins container runs builds through the host's Docker daemon, and it joins minikube's Docker network so `kubectl` can reach the cluster's API server directly.

## Prerequisites
- Docker Desktop, [minikube](https://minikube.sigs.k8s.io/), and `kubectl` on your machine
- A GitHub personal access token (classic) with `write:packages` for pushing to GHCR
- Git Bash to run `ci/jenkins/create-kubeconfig.sh`. WSL's bash won't work: it can't see the Windows `kubectl`.

## 1. Start minikube
```
minikube start --driver=docker
```
This also creates the `minikube` Docker network that Jenkins joins. A `Failing to connect to https://registry.k8s.io/` warning is harmless as long as the pods start later: the app's images come from GHCR.

## 2. Create Jenkins' cluster credentials
```
bash ci/jenkins/create-kubeconfig.sh
```
That's from Git Bash. In PowerShell, `bash` opens WSL instead, so call Git Bash directly:
```
& "C:\Program Files\Git\bin\bash.exe" ci/jenkins/create-kubeconfig.sh
```
The script uses your own kubectl context to apply [`ci/jenkins/rbac.yaml`](../ci/jenkins/rbac.yaml). That file creates a `jenkins` ServiceAccount allowed to manage only Deployments and Services in the `default` namespace. The script then writes `ci/jenkins/kubeconfig`, which contains the account's token, the cluster CA, and `https://<minikube ip>:8443`. The file is gitignored; never commit it.

Rerun the script whenever you recreate minikube or its IP changes, then re-upload the file (step 4).

## 3. Start Jenkins
```
docker compose -f ci/jenkins/compose.yaml up -d --build
```
- UI: http://localhost:8081
- The image ([`ci/jenkins/Dockerfile`](../ci/jenkins/Dockerfile)) is Jenkins LTS plus the Docker CLI, buildx, `kubectl` and `kustomize`. Keep `KUBECTL_VERSION` within one minor version of your cluster (`kubectl version` shows both).
- Jenkins data lives in the `jenkins_home` volume. If you already have one from an earlier `docker run -v jenkins_home:...`, it's reused and your jobs and credentials carry over. Remove the old container first (`docker rm -f jenkins`); the volume is kept. Compose then warns that the volume "already exists but was not created by Docker Compose", which is expected.
- On first start, unlock Jenkins with the password from `docker compose -f ci/jenkins/compose.yaml exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword`, and choose **Install suggested plugins**.

## 4. Add credentials
**Manage Jenkins → Credentials → (global) → Add Credentials**. The IDs must match exactly, because the Jenkinsfile references them:

| ID | Kind | Value |
|---|---|---|
| `ghcr-creds` | Username with password | GitHub username + the PAT |
| `jenkins-kubeconfig-file` | Secret file | `ci/jenkins/kubeconfig` from step 2 |

If the credential already exists (for example, after recreating minikube), click it, then **Update → Replace** and pick the new file.

## 5. Create the pipeline job
**New Item → Pipeline**. Under *Pipeline*, choose **Pipeline script from SCM**: Git, this repo's URL, branch `*/main`, script path `Jenkinsfile`.

Optional, to build on every push: add a GitHub webhook to `http://<JENKINS_HOST>/github-webhook/` and enable **GitHub hook trigger for GITScm polling** on the job. Your Jenkins has to be reachable from GitHub for this; otherwise use **Poll SCM**.

## 6. Run it and open the app
Run **Build Now**. When the Deploy stage passes:
```
minikube service frontend --url
```
On Windows with the Docker driver, this command keeps a tunnel open, so leave its terminal running while you use the app. The frontend Service is a NodePort (30080). nginx in the frontend pod proxies `/api/*` to the `backend` Service.

## Notes
- **Old cluster won't start** (`K8S_APISERVER_MISSING: apiserver process never appeared`): the kubelet's client certificate expires a year after the cluster is created. Recreate the cluster with `minikube delete && minikube start --driver=docker`, then redo steps 2 and 4 (the IP, token and CA all change).
- **Bootstrapping without Jenkins**: `kubectl apply -k k8s/` deploys the `:latest` images.
- **Private GHCR packages**: the cluster pulls images anonymously, so either make the two packages public (GitHub → Packages → Package settings) or add an `imagePullSecret` to the Deployments.
- **Disk usage**: builds share the host's Docker daemon. The pipeline removes each build's `sha-` tags, but the image layers still pile up; run `docker image prune` now and then.
- **Tests need the network**: the backend suite parses `campus.zip`, which calls the CPSC 310 geolocation server. If that server goes away, the rooms tests will fail.
