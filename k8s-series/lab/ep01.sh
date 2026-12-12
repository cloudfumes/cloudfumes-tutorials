#!/usr/bin/env bash
# Episode 1 demo: a real kind cluster. Prints each command, then its real output.
set -uo pipefail
run() { echo "\$ $*"; eval "$@" 2>&1; echo; }
run kubectl version
run kubectl get nodes -o wide
run kubectl create deployment kartly-web --image=nginx:1.29 --replicas=3
kubectl rollout status deployment/kartly-web --timeout=180s >/dev/null
run kubectl get pods -o wide
P=$(kubectl get pods -l app=kartly-web -o jsonpath='{.items[0].metadata.name}')
run kubectl delete pod "$P" --wait=false
sleep 1
run kubectl get pods
kubectl rollout status deployment/kartly-web --timeout=180s >/dev/null; sleep 3
run kubectl get pods
run kubectl scale deployment kartly-web --replicas=5
kubectl rollout status deployment/kartly-web --timeout=180s >/dev/null
run kubectl get deployment kartly-web
run kubectl get pods
