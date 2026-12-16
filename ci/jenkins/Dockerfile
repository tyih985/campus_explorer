# Jenkins controller that can run this repo's Jenkinsfile:
#   docker CLI + buildx   build and push images through the host's Docker daemon (socket mounted by compose.yaml)
#   kubectl + kustomize   deploy to minikube (compose.yaml joins the container to the "minikube" network)
FROM jenkins/jenkins:lts-jdk21

USER root

# Docker's apt repo, CLI and buildx only. Debian's docker.io package would also install a daemon we don't use.
RUN apt-get update \
	&& apt-get install -y --no-install-recommends ca-certificates curl \
	&& install -m 0755 -d /etc/apt/keyrings \
	&& curl -fsSL https://download.docker.com/linux/debian/gpg -o /etc/apt/keyrings/docker.asc \
	&& echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/debian $(. /etc/os-release && echo "$VERSION_CODENAME") stable" \
		> /etc/apt/sources.list.d/docker.list \
	&& apt-get update \
	&& apt-get install -y --no-install-recommends docker-ce-cli docker-buildx-plugin \
	&& rm -rf /var/lib/apt/lists/*

# Keep kubectl within one minor version of the cluster (`kubectl version` shows the server's).
ARG KUBECTL_VERSION=v1.33.13
ARG KUSTOMIZE_VERSION=v5.8.3
RUN arch="$(dpkg --print-architecture)" \
	&& kubectl_url="https://dl.k8s.io/release/${KUBECTL_VERSION}/bin/linux/${arch}/kubectl" \
	&& curl -fsSLo /usr/local/bin/kubectl "$kubectl_url" \
	&& echo "$(curl -fsSL "$kubectl_url.sha256")  /usr/local/bin/kubectl" | sha256sum -c - \
	&& chmod +x /usr/local/bin/kubectl \
	&& curl -fsSL "https://github.com/kubernetes-sigs/kustomize/releases/download/kustomize%2F${KUSTOMIZE_VERSION}/kustomize_${KUSTOMIZE_VERSION}_linux_${arch}.tar.gz" \
		| tar -xz -C /usr/local/bin kustomize

USER jenkins
