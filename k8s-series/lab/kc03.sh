#!/usr/bin/env bash
# Course episode 3: your own cluster on a laptop with kind, first kubectl commands, YAML. Real output.
set -uo pipefail
cd "$(dirname "$0")/kc03"
run() { echo "\$ $*"; eval "$@" 2>&1; echo; }
curl -sLo /tmp/kind https://kind.sigs.k8s.io/dl/latest/kind-linux-amd64 && chmod +x /tmp/kind && sudo mv /tmp/kind /usr/local/bin/kind
run kind version
run kubectl version --client
run cat kind.yaml
start=$SECONDS
run kind create cluster --config kind.yaml --wait 180s
echo "# cluster ready in $((SECONDS-start)) seconds"; echo
run kubectl cluster-info
run kubectl get nodes
run kubectl config current-context
run kubectl run hello --image=nginx:1.29
kubectl wait --for=condition=Ready pod/hello --timeout=120s >/dev/null
run kubectl get pods
run kubectl run hello --image=nginx:1.29 --dry-run=client -o yaml
run kubectl delete pod hello --wait=false
( cd ../ep02-app && docker build -q -t kartly-web:1.0 . >/dev/null )
run kind load docker-image kartly-web:1.0 --name kartly
run cat pod.yaml
run kubectl apply -f pod.yaml
kubectl wait --for=condition=Ready pod/kartly-web --timeout=120s >/dev/null
run kubectl get pods -o wide
run "kubectl describe pod kartly-web | sed -n '/^Events:/,\$p'"
kubectl port-forward pod/kartly-web 8080:3000 >/tmp/pf.log 2>&1 &
sleep 3
run curl -s localhost:8080
kill %1 2>/dev/null
run kubectl logs kartly-web
run kubectl explain pod.spec.containers.image
run kubectl delete -f pod.yaml
run kind get clusters
run kind delete cluster --name kartly
