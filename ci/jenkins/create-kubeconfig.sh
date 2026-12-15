#!/usr/bin/env bash
# Writes ci/jenkins/kubeconfig with credentials for the jenkins ServiceAccount defined in rbac.yaml.
#   bash ci/jenkins/create-kubeconfig.sh     (needs minikube running and your kubectl context set to it)
# Upload the result to Jenkins as the "jenkins-kubeconfig-file" Secret file credential.
# Rerun after recreating minikube or whenever `minikube ip` changes.
set -euo pipefail

cd "$(dirname "$0")"

kubectl apply -f rbac.yaml

token=""
for _ in $(seq 1 30); do
	token="$(kubectl -n jenkins get secret jenkins-token -o jsonpath='{.data.token}')"
	[ -n "$token" ] && break
	sleep 1
done
if [ -z "$token" ]; then
	echo "The jenkins-token Secret was never populated." >&2
	exit 1
fi
ca="$(kubectl -n jenkins get secret jenkins-token -o 'jsonpath={.data.ca\.crt}')"

# Jenkins joins minikube's Docker network, so it talks to the API server on the node IP directly.
# tr: minikube.exe prints CRLF on Windows.
server="https://$(minikube ip | tr -d '\r'):8443"

cat > kubeconfig <<EOF
apiVersion: v1
kind: Config
clusters:
  - name: minikube
    cluster:
      server: ${server}
      certificate-authority-data: ${ca}
users:
  - name: jenkins
    user:
      token: $(printf '%s' "$token" | base64 -d)
contexts:
  - name: jenkins@minikube
    context:
      cluster: minikube
      namespace: default
      user: jenkins
current-context: jenkins@minikube
EOF

echo "Wrote $(pwd)/kubeconfig for ${server}"
