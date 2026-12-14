#!/usr/bin/env bash
# Course episode 12: probes, requests and limits. Real output.
set -uo pipefail
cd "$(dirname "$0")/kc12"
run() { echo "\$ $*"; eval "$@" 2>&1; echo; }
kubectl wait --for=condition=Ready nodes --all --timeout=180s >/dev/null
docker build -q -t kartly-health:1.0 app >/dev/null
kind load docker-image kartly-health:1.0 --name kartly >/dev/null 2>&1
kubectl create namespace shop >/dev/null
kubectl apply -f svc.yaml >/dev/null
kubectl run client -n shop --image=busybox:1.37 --restart=Never -- sleep 3600 >/dev/null
kubectl wait --for=condition=Ready pod/client -n shop --timeout=60s >/dev/null
calls() { for i in $(seq 1 $1); do r=$(kubectl exec -n shop client -- wget -qO- -T 2 http://web 2>&1); case "$r" in *'"status":"open"'*) echo "200 open";; *503*) echo "503 warming up";; *) echo "other: ${r:0:60}";; esac; sleep 0.5; done | sort | uniq -c; }
echo "##### PART 1: no probes"
run cat web-noprobe.yaml
run kubectl apply -f web-noprobe.yaml
sleep 4
run kubectl get pods -n shop -l app=web
echo "\$ 20 calls to http://web over 10 seconds, counted"; calls 20; echo
kubectl rollout status deploy/web -n shop --timeout=60s >/dev/null; sleep 15
echo "##### PART 2: readiness and liveness probes"
run "diff web-noprobe.yaml web-probes.yaml"
run kubectl apply -f web-probes.yaml
sleep 6
run kubectl get pods -n shop -l app=web
echo "\$ 20 calls to http://web during the rollout, counted"; calls 20; echo
kubectl rollout status deploy/web -n shop --timeout=180s >/dev/null; sleep 2
run kubectl get pods -n shop -l app=web
echo "##### PART 3: a stuck app"
P=$(kubectl get pods -n shop -l app=web -o jsonpath='{.items[0].metadata.name}')
run kubectl exec -n shop $P -- wget -qO- http://localhost:3000/hang
sleep 20
run kubectl get pod $P -n shop
run "kubectl get events -n shop --field-selector involvedObject.name=$P -o custom-columns=REASON:.reason,MESSAGE:.message | grep -E 'Unhealthy|Killing' | head -4"
echo "##### PART 4: metrics, requests and the scheduler"
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml >/dev/null 2>&1
kubectl patch deployment metrics-server -n kube-system --type=json -p '[{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--kubelet-insecure-tls"}]' >/dev/null
kubectl rollout status deploy/metrics-server -n kube-system --timeout=180s >/dev/null; sleep 45
run kubectl top pods -n shop -l app=web
run "kubectl describe node kartly-worker | grep -A9 'Allocated resources'"
echo "##### PART 5: memory limit"
P2=$(kubectl get pods -n shop -l app=web -o jsonpath='{.items[1].metadata.name}')
run kubectl exec -n shop $P2 -- wget -qO- http://localhost:3000/leak
sleep 8
run kubectl get pod $P2 -n shop
run "kubectl get pod $P2 -n shop -o jsonpath='{.status.containerStatuses[0].lastState.terminated.reason} exit code {.status.containerStatuses[0].lastState.terminated.exitCode}'; echo"
run "kubectl logs -n shop $P2 --previous | tail -3"
echo "##### PART 6: CPU limit and in-place resize"
run cat cpu.yaml
run kubectl apply -f cpu.yaml
kubectl wait --for=condition=Ready pod/cpu-demo -n shop --timeout=60s >/dev/null; sleep 4
run kubectl exec -n shop cpu-demo -- wget -qO- http://localhost:3000/burn
sleep 40
run kubectl top pod cpu-demo -n shop
run "kubectl patch pod cpu-demo -n shop --subresource resize --patch '{\"spec\":{\"containers\":[{\"name\":\"web\",\"resources\":{\"requests\":{\"cpu\":\"500m\"},\"limits\":{\"cpu\":\"1\"}}}]}}'"
sleep 30
run kubectl top pod cpu-demo -n shop
run kubectl get pod cpu-demo -n shop
run "kubectl get pod cpu-demo -n shop -o jsonpath='{.status.containerStatuses[0].resources}'; echo"
echo "##### PART 7: QoS classes"
kubectl apply -f besteffort.yaml -f guaranteed.yaml >/dev/null; sleep 5
run "kubectl get pods -n shop -o custom-columns=NAME:.metadata.name,QOS:.status.qosClass | grep -v client"
