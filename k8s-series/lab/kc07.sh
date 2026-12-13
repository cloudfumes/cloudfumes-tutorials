#!/usr/bin/env bash
# Course episode 7: Services. Real output.
set -uo pipefail
cd "$(dirname "$0")/kc07"
run() { echo "\$ $*"; eval "$@" 2>&1; echo; }
kubectl wait --for=condition=Ready nodes --all --timeout=180s >/dev/null
( cd ../ep02-app && docker build -q -t kartly-web:1.0 . >/dev/null )
kind load docker-image kartly-web:1.0 --name kartly >/dev/null 2>&1
echo "##### PART 1: pod addresses change"
run kubectl apply -f payments.yaml
kubectl rollout status deployment/payments --timeout=120s >/dev/null
run kubectl get pods -l app=payments -o wide
P=$(kubectl get pods -l app=payments -o jsonpath='{.items[0].metadata.name}')
run kubectl delete pod $P
kubectl rollout status deployment/payments --timeout=120s >/dev/null; sleep 2
run kubectl get pods -l app=payments -o wide
echo "##### PART 2: a Service"
run cat payments-svc.yaml
run kubectl apply -f payments-svc.yaml
run kubectl get service payments
run kubectl get endpointslices -l kubernetes.io/service-name=payments
kubectl run cart --image=busybox:1.37 --restart=Never -- sleep 3600 >/dev/null
kubectl wait --for=condition=Ready pod/cart --timeout=120s >/dev/null
run "kubectl exec cart -- sh -c 'for i in 1 2 3 4 5 6; do wget -qO- http://payments; echo; done'"
run kubectl exec cart -- nslookup payments
run kubectl exec cart -- cat /etc/resolv.conf
echo "##### PART 3: pods change, the Service doesn't"
run kubectl scale deployment payments --replicas=5
kubectl rollout status deployment/payments --timeout=120s >/dev/null; sleep 3
run kubectl get endpointslices -l kubernetes.io/service-name=payments
run kubectl get service payments
echo "##### PART 4: kube-proxy"
run kubectl get pods -n kube-system -l k8s-app=kube-proxy -o wide
run "docker exec kartly-worker iptables-save | grep -c 'default/payments'"
run "docker exec kartly-worker iptables-save | grep 'default/payments' | grep -- '-j KUBE-SEP' | head -5 | cut -c1-170"
echo "##### PART 5: NodePort and LoadBalancer"
run kubectl expose deployment payments --name=payments-np --type=NodePort --port=80 --target-port=3000
NP=$(kubectl get svc payments-np -o jsonpath='{.spec.ports[0].nodePort}')
run kubectl get service payments-np
sleep 5
run "docker exec kartly-control-plane curl -s --retry 5 --retry-delay 2 --retry-all-errors http://kartly-worker:$NP"
run kubectl expose deployment payments --name=payments-lb --type=LoadBalancer --port=80 --target-port=3000
sleep 5
run kubectl get service payments-lb
run kubectl get services
