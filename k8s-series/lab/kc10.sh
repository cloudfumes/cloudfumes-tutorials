#!/usr/bin/env bash
# Course episode 10: Ingress and the Gateway API. Real output.
set -uo pipefail
cd "$(dirname "$0")/kc10"
run() { echo "\$ $*"; eval "$@" 2>&1; echo; }
kubectl wait --for=condition=Ready nodes --all --timeout=180s >/dev/null
( cd ../ep02-app && docker build -q -t kartly-web:1.0 . >/dev/null )
kind load docker-image kartly-web:1.0 --name kartly >/dev/null 2>&1
kubectl apply -f apps.yaml >/dev/null
for d in web web-v2 payments; do kubectl rollout status deploy/$d -n shop --timeout=120s >/dev/null; done
kubectl rollout status deploy/admin -n admin --timeout=120s >/dev/null
echo "##### PART 1: the apps"
run kubectl get deployments -n shop
run kubectl get deployments -n admin
echo "##### PART 2: an Ingress with no controller"
run cat ingress.yaml
run kubectl apply -f ingress.yaml
sleep 10
run kubectl get ingress -n shop
run kubectl get ingressclass
echo "##### PART 3: Gateway API CRDs"
GW=$(curl -s https://api.github.com/repos/kubernetes-sigs/gateway-api/releases/latest | jq -r .tag_name)
echo "# Gateway API version: $GW"
run "kubectl apply --server-side -f https://github.com/kubernetes-sigs/gateway-api/releases/download/$GW/standard-install.yaml | tail -12"
run "kubectl api-resources --api-group=gateway.networking.k8s.io"
echo "##### PART 4: a controller (Envoy Gateway)"
EG=$(curl -s https://api.github.com/repos/envoyproxy/gateway/releases/latest | jq -r .tag_name)
echo "# Envoy Gateway version: $EG"
helm template eg-crds oci://docker.io/envoyproxy/gateway-crds-helm --version $EG --set crds.gatewayAPI.enabled=false --set crds.envoyGateway.enabled=true 2>/dev/null | kubectl apply --server-side -f - >/dev/null 2>&1
run "helm install eg oci://docker.io/envoyproxy/gateway-helm --version $EG -n envoy-gateway-system --create-namespace --skip-crds 2>&1 | grep -E 'NAME|STATUS|NAMESPACE'"
kubectl wait --timeout=5m -n envoy-gateway-system deployment/envoy-gateway --for=condition=Available >/dev/null 2>&1
run kubectl get pods -n envoy-gateway-system
echo "##### PART 5: GatewayClass and Gateway"
run cat gatewayclass.yaml
run kubectl apply -f gatewayclass.yaml
sleep 5
run kubectl get gatewayclass
run cat gateway.yaml
run kubectl apply -f gateway.yaml
kubectl wait --timeout=3m -n shop gateway/kartly --for=condition=Programmed >/dev/null 2>&1
run kubectl get gateway -n shop
run kubectl get pods,svc -n envoy-gateway-system -l gateway.envoyproxy.io/owning-gateway-name=kartly
NP=$(kubectl get svc -n envoy-gateway-system -l gateway.envoyproxy.io/owning-gateway-name=kartly -o jsonpath='{.items[0].spec.ports[?(@.port==80)].nodePort}')
echo "# NodePort: $NP"
c() { docker exec kartly-control-plane curl -s --max-time 5 -o /dev/null -w "%{http_code}" -H "Host: $1" "http://kartly-worker:$NP$2"; echo; }
b() { docker exec kartly-control-plane curl -s --max-time 5 -H "Host: $1" "http://kartly-worker:$NP$2"; echo; }
echo "##### PART 6: HTTPRoute by host and path"
run cat routes.yaml
run kubectl apply -f routes.yaml
sleep 8
run kubectl get httproute -n shop
echo "\$ curl -H 'Host: kartly.local' http://kartly-worker:$NP/"; b kartly.local /; echo
echo "\$ curl -H 'Host: kartly.local' http://kartly-worker:$NP/payments/checkout"; b kartly.local /payments/checkout; echo
echo "\$ curl -o /dev/null -w '%{http_code}' -H 'Host: other.example' http://kartly-worker:$NP/"; c other.example /; echo
echo "##### PART 7: another team, another namespace"
run cat admin-route.yaml
run kubectl apply -f admin-route.yaml
sleep 8
run "kubectl get httproute admin -n admin -o jsonpath='{range .status.parents[0].conditions[*]}{.type}={.status} ({.reason}){\"\\n\"}{end}'"
echo "\$ curl -o /dev/null -w '%{http_code}' -H 'Host: admin.kartly.local' http://kartly-worker:$NP/"; c admin.kartly.local /; echo
run "kubectl patch gateway kartly -n shop --type=json -p '[{\"op\":\"add\",\"path\":\"/spec/listeners/0/allowedRoutes\",\"value\":{\"namespaces\":{\"from\":\"All\"}}}]'"
sleep 8
run "kubectl get httproute admin -n admin -o jsonpath='{range .status.parents[0].conditions[*]}{.type}={.status} ({.reason}){\"\\n\"}{end}'"
echo "\$ curl -H 'Host: admin.kartly.local' http://kartly-worker:$NP/"; b admin.kartly.local /; echo
echo "##### PART 8: canary, 90/10"
run "diff routes.yaml canary.yaml"
run kubectl apply -f canary.yaml
sleep 8
echo "\$ for i in \$(seq 1 50); do curl -s -H 'Host: kartly.local' http://kartly-worker:$NP/ | grep -o '\"host\":\"[a-z0-9-]*' | cut -d- -f1,2; done | sort | uniq -c"
for i in $(seq 1 50); do b kartly.local / | grep -o '"host":"[a-z0-9-]*' | sed 's/"host":"//' | sed -E 's/-[a-z0-9]+-[a-z0-9]+$//'; done | sort | uniq -c
echo
echo "##### PART 9: everything"
run kubectl get gateway,httproute -A
