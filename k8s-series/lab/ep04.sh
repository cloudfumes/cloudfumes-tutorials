#!/usr/bin/env bash
# Episode 4 demo: pods up close. Real output.
set -uo pipefail
cd "$(dirname "$0")/ep04"
run() { echo "\$ $*"; eval "$@" 2>&1; echo; }
kubectl wait --for=condition=Ready nodes --all --timeout=180s >/dev/null
run cat pod.yaml
run kubectl apply -f pod.yaml
kubectl wait --for=condition=Ready pod/kartly-web --timeout=120s >/dev/null
run kubectl get pod kartly-web -o wide
run "kubectl describe pod kartly-web | sed -n '/^Events:/,\$p'"
run kubectl exec kartly-web -- nginx -v
run kubectl delete pod kartly-web
run kubectl get pods
run kubectl apply -f sidecar.yaml
kubectl wait --for=condition=Ready pod/kartly-shop --timeout=120s >/dev/null
run kubectl get pod kartly-shop
run "kubectl get pod kartly-shop -o jsonpath='{.status.podIP}{\"\\n\"}'"
run kubectl exec kartly-shop -c helper -- wget -qO- localhost/banner.txt
run kubectl exec kartly-shop -c helper -- hostname -i
run kubectl exec kartly-shop -c web -- hostname -i
run kubectl apply -f crash.yaml
sleep 50
run kubectl get pod kartly-broken
run kubectl logs kartly-broken
run "kubectl describe pod kartly-broken | grep -E 'State|Reason|Exit Code|Restart Count|Back-off' | head -8"
