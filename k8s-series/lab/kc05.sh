#!/usr/bin/env bash
# Course episode 5: pods up close, and debugging the three classic failures. Real output.
set -uo pipefail
cd "$(dirname "$0")/kc05"
run() { echo "\$ $*"; eval "$@" 2>&1; echo; }
kubectl wait --for=condition=Ready nodes --all --timeout=180s >/dev/null
echo "##### PART 1: a pod"
run kubectl apply -f pod.yaml
kubectl wait --for=condition=Ready pod/kartly-web --timeout=120s >/dev/null
run kubectl get pod kartly-web -o wide
run kubectl delete pod kartly-web
run kubectl get pods
echo "##### PART 2: two containers, one pod"
run kubectl apply -f sidecar.yaml
kubectl wait --for=condition=Ready pod/kartly-shop --timeout=120s >/dev/null
run kubectl get pod kartly-shop
run kubectl exec kartly-shop -c helper -- wget -qO- localhost/banner.txt
run kubectl exec kartly-shop -c helper -- hostname -i
run kubectl exec kartly-shop -c web -- hostname -i
kubectl delete pod kartly-shop --wait=false >/dev/null
echo "##### PART 3: CrashLoopBackOff"
run kubectl apply -f crash.yaml
run "timeout 60 kubectl get pod kartly-api -w"
run kubectl get pod kartly-api
for i in 1 2 3 4 5 6 7 8 9 10; do kubectl logs kartly-api --previous >/tmp/prev.txt 2>&1 && grep -q ERROR /tmp/prev.txt && break; sleep 2; done
echo "\$ kubectl logs kartly-api --previous"; cat /tmp/prev.txt; echo
run "kubectl describe pod kartly-api | grep -E -A4 'Last State' | cut -c1-120"
run "kubectl describe pod kartly-api | grep -E 'Restart Count|Back-off' | cut -c1-160"
kubectl delete pod kartly-api --wait=true >/dev/null
run kubectl apply -f crash-fixed.yaml
kubectl wait --for=condition=Ready pod/kartly-api --timeout=120s >/dev/null
run kubectl get pod kartly-api
run kubectl logs kartly-api
echo "##### PART 4: ImagePullBackOff"
run kubectl apply -f badimage.yaml
sleep 30
run kubectl get pod kartly-promo
run "kubectl describe pod kartly-promo | sed -n '/^Events:/,\$p' | cut -c1-170"
run kubectl set image pod/kartly-promo web=nginx:1.29
kubectl wait --for=condition=Ready pod/kartly-promo --timeout=120s >/dev/null
run kubectl get pod kartly-promo
echo "##### PART 5: Pending"
run kubectl apply -f huge.yaml
sleep 10
run kubectl get pod kartly-reports
run "kubectl describe pod kartly-reports | sed -n '/^Events:/,\$p' | cut -c1-200"
run "kubectl describe node kartly-worker | grep -A6 'Allocatable:'"
run kubectl get pods
