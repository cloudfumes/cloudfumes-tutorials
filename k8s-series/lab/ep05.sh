#!/usr/bin/env bash
# Episode 5 demo: deployments, scaling, rolling updates, rollback. Real output.
set -uo pipefail
cd "$(dirname "$0")/ep05"
run() { echo "\$ $*"; eval "$@" 2>&1; echo; }
kubectl wait --for=condition=Ready nodes --all --timeout=180s >/dev/null
run kubectl apply -f deploy.yaml
kubectl rollout status deployment/kartly-web --timeout=180s >/dev/null
run kubectl get deployment,replicaset -l app=kartly-web
run "kubectl get pods -l app=kartly-web -o custom-columns=POD:.metadata.name,IMAGE:.spec.containers[0].image,NODE:.spec.nodeName"
run "kubectl set image deployment/kartly-web web=nginx:1.29 && kubectl annotate deployment/kartly-web kubernetes.io/change-cause='upgrade to nginx 1.29' --overwrite"
run "kubectl rollout status deployment/kartly-web --timeout=180s"
run kubectl get replicaset -l app=kartly-web
run "kubectl describe deployment kartly-web | sed -n '/^Events:/,\$p'"
run kubectl rollout history deployment/kartly-web
run "kubectl set image deployment/kartly-web web=nginx:9.99-doesnotexist && kubectl annotate deployment/kartly-web kubernetes.io/change-cause='bad release: typo in tag' --overwrite"
sleep 40
run kubectl get pods -l app=kartly-web
run kubectl get deployment kartly-web
run "kubectl rollout status deployment/kartly-web --timeout=5s"
run kubectl rollout history deployment/kartly-web
run kubectl rollout undo deployment/kartly-web
run "kubectl rollout status deployment/kartly-web --timeout=180s"
run "kubectl get pods -l app=kartly-web -o custom-columns=POD:.metadata.name,IMAGE:.spec.containers[0].image,STATUS:.status.phase"
run kubectl scale deployment kartly-web --replicas=8
kubectl rollout status deployment/kartly-web --timeout=180s >/dev/null
run kubectl get deployment kartly-web
