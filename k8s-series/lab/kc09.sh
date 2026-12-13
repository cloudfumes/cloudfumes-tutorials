#!/usr/bin/env bash
# Course episode 9: project, put all of Kartly online. Real output.
set -uo pipefail
cd "$(dirname "$0")/kc09"
run() { echo "\$ $*"; eval "$@" 2>&1; echo; }
shop() { docker exec kartly-control-plane curl -s --retry 10 --retry-delay 2 --retry-all-errors http://kartly-worker:30080; echo; }
kubectl wait --for=condition=Ready nodes --all --timeout=180s >/dev/null
echo "##### PART 1: build the two images"
run "cd ../ep02-app && docker build -q -t kartly-web:1.0 . && cd - >/dev/null"
run "docker build -q -t kartly-shop:2.0 app"
run docker images --format "'{{.Repository}}:{{.Tag}}  {{.Size}}'" kartly-*
run "kind load docker-image kartly-web:1.0 kartly-shop:2.0 --name kartly 2>&1 | tail -2"
echo "##### PART 2: the folder"
run ls k8s
echo "##### PART 3: Secret first, then everything"
run kubectl apply -f k8s/00-namespace.yaml
run kubectl create secret generic db-secret -n shop --from-literal=DATABASE_URL=postgres://kartly-db:5432/shop --from-literal=DB_PASSWORD=sup3r-s3cret
run kubectl apply -f k8s/
kubectl annotate deployment/web -n shop kubernetes.io/change-cause="first release 2.0" >/dev/null
kubectl rollout status deployment/payments -n shop --timeout=120s >/dev/null
kubectl rollout status deployment/web -n shop --timeout=120s >/dev/null; sleep 2
run kubectl get deployments,services -n shop
run kubectl get pods -n shop -o wide
run kubectl logs -n shop deployment/web
echo "##### PART 4: open the shop"
run "docker exec kartly-control-plane curl -s http://kartly-worker:30080"; echo
for i in 1 2 3 4; do shop; done > calls.txt
echo "\$ for i in 1 2 3 4; do curl -s http://kartly-worker:30080; done"; cat calls.txt; echo
echo "##### PART 5: a pod dies"
P=$(kubectl get pods -n shop -l app=web -o jsonpath='{.items[0].metadata.name}')
run kubectl delete pod -n shop $P
sleep 1
run kubectl get pods -n shop -l app=web
kubectl rollout status deployment/web -n shop --timeout=120s >/dev/null; kubectl wait --for=delete pod/$P -n shop --timeout=60s >/dev/null 2>&1; sleep 1
run kubectl get pods -n shop -l app=web
echo "\$ curl -s http://kartly-worker:30080"; shop; echo
echo "##### PART 6: sale night, scale up"
run kubectl scale deployment web -n shop --replicas=6
kubectl rollout status deployment/web -n shop --timeout=120s >/dev/null; sleep 2
run kubectl get deployment web -n shop
echo "##### PART 7: change the banner, no rebuild"
run "kubectl patch configmap kartly-config -n shop --type merge -p '{\"data\":{\"SALE_BANNER\":\"30% off\"}}'"
run kubectl rollout restart deployment/web -n shop
kubectl rollout status deployment/web -n shop --timeout=180s >/dev/null; sleep 5
kubectl annotate deployment/web -n shop kubernetes.io/change-cause="banner 30% off" --overwrite >/dev/null
echo "\$ curl -s http://kartly-worker:30080"; shop; echo
echo "##### PART 8: a bad release, and the rollback"
run kubectl set image deployment/web -n shop web=kartly-shop:2.1
kubectl annotate deployment/web -n shop kubernetes.io/change-cause="release 2.1" --overwrite >/dev/null
sleep 30
run kubectl get pods -n shop -l app=web
echo "\$ curl -s http://kartly-worker:30080"; shop; echo
run kubectl rollout history deployment/web -n shop
run kubectl rollout undo deployment/web -n shop
kubectl rollout status deployment/web -n shop --timeout=180s >/dev/null; sleep 8
run kubectl get pods -n shop -l app=web
echo "\$ curl -s http://kartly-worker:30080"; shop; echo
echo "##### PART 9: what we built"
run kubectl get all -n shop
echo "##### PART 10: clean up"
run kubectl delete namespace shop
run kubectl get namespaces
