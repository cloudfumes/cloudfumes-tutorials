#!/usr/bin/env bash
# Course episode 11: storage. Real output.
set -uo pipefail
cd "$(dirname "$0")/kc11"
run() { echo "\$ $*"; eval "$@" 2>&1; echo; }
kubectl wait --for=condition=Ready nodes --all --timeout=180s >/dev/null
kubectl create namespace shop >/dev/null
echo "##### PART 1: data in a pod dies with the pod"
kubectl apply -f nopvc.yaml >/dev/null; kubectl wait --for=condition=Ready pod/scratch -n shop --timeout=120s >/dev/null
run "kubectl exec -n shop scratch -- sh -c 'echo order-1001 > /tmp/orders.txt; cat /tmp/orders.txt'"
run kubectl delete pod scratch -n shop
kubectl apply -f nopvc.yaml >/dev/null; kubectl wait --for=condition=Ready pod/scratch -n shop --timeout=120s >/dev/null
run kubectl exec -n shop scratch -- cat /tmp/orders.txt
echo "##### PART 2: storage classes"
run kubectl get storageclass
echo "##### PART 3: a claim"
run cat pvc.yaml
run kubectl apply -f pvc.yaml
sleep 3
run kubectl get pvc -n shop
run "kubectl describe pvc uploads -n shop | tail -3"
run kubectl apply -f uploader.yaml
kubectl wait --for=condition=Ready pod/uploader -n shop --timeout=120s >/dev/null
run kubectl get pvc -n shop
run kubectl get pv
echo "##### PART 4: the data survives the pod"
run "kubectl exec -n shop uploader -- sh -c 'echo product-photo-42.jpg > /data/uploads.txt; cat /data/uploads.txt'"
run kubectl delete pod uploader -n shop
kubectl apply -f uploader.yaml >/dev/null; kubectl wait --for=condition=Ready pod/uploader -n shop --timeout=120s >/dev/null
run kubectl exec -n shop uploader -- cat /data/uploads.txt
PV=$(kubectl get pvc uploads -n shop -o jsonpath='{.spec.volumeName}')
run "kubectl get pv $PV -o jsonpath='{.spec.nodeAffinity.required.nodeSelectorTerms[0].matchExpressions[0].values[0]}'; echo"
run kubectl get pod uploader -n shop -o wide
echo "##### PART 5: a real database, as a StatefulSet"
kubectl create secret generic db-secret -n shop --from-literal=DB_PASSWORD=sup3r-s3cret >/dev/null
run cat postgres.yaml
run kubectl apply -f postgres.yaml
kubectl rollout status statefulset/postgres -n shop --timeout=180s >/dev/null
for i in $(seq 1 30); do kubectl exec -n shop postgres-0 -- pg_isready -U postgres >/dev/null 2>&1 && break; sleep 2; done
run kubectl get statefulset,pods,pvc -n shop -l app=postgres
run kubectl get pvc -n shop
Q() { kubectl exec -n shop postgres-0 -- psql -U postgres -c "$1"; }
echo "\$ psql: CREATE TABLE orders ...; INSERT 3 orders"
Q "CREATE TABLE orders (id int primary key, item text, total numeric);" 2>&1
Q "INSERT INTO orders VALUES (1001,'sneakers',2499),(1002,'hoodie',1799),(1003,'cap',599);" 2>&1; echo
run "kubectl exec -n shop postgres-0 -- psql -U postgres -c 'SELECT * FROM orders;'"
echo "##### PART 6: kill the database pod"
run "kubectl get pod postgres-0 -n shop -o jsonpath='{.metadata.uid}'; echo"
run kubectl delete pod postgres-0 -n shop
kubectl wait --for=condition=Ready pod/postgres-0 -n shop --timeout=180s >/dev/null
for i in $(seq 1 30); do kubectl exec -n shop postgres-0 -- pg_isready -U postgres >/dev/null 2>&1 && break; sleep 2; done
run kubectl get pods -n shop -l app=postgres
run "kubectl get pod postgres-0 -n shop -o jsonpath='{.metadata.uid}'; echo"
run "kubectl exec -n shop postgres-0 -- psql -U postgres -c 'SELECT * FROM orders;'"
echo "##### PART 7: stable names and order"
run cat counter.yaml
run kubectl apply -f counter.yaml
kubectl rollout status statefulset/cache -n shop --timeout=180s >/dev/null
run "kubectl get pods -n shop -l app=cache -o custom-columns=NAME:.metadata.name,STARTED:.status.startTime"
run "kubectl get pvc -n shop -l app=cache"
run kubectl get pvc -n shop
kubectl run dns --image=busybox:1.37 -n shop --restart=Never -- sleep 3600 >/dev/null; kubectl wait --for=condition=Ready pod/dns -n shop --timeout=60s >/dev/null
run "kubectl exec -n shop dns -- nslookup cache-1.cache.shop.svc.cluster.local | tail -3"
run "kubectl exec -n shop dns -- nslookup postgres-0.postgres.shop.svc.cluster.local | tail -3"
run kubectl delete pod cache-1 -n shop
kubectl wait --for=condition=Ready pod/cache-1 -n shop --timeout=120s >/dev/null 2>&1; sleep 2
run kubectl exec -n shop cache-1 -- cat /data/id
run kubectl scale statefulset cache -n shop --replicas=1
sleep 15
run kubectl get pods -n shop -l app=cache
run kubectl get pvc -n shop
echo "##### PART 8: what happens on delete"
run kubectl delete statefulset postgres -n shop
run kubectl get pvc -n shop
run "kubectl get pv -o custom-columns=NAME:.metadata.name,CLAIM:.spec.claimRef.name,RECLAIM:.spec.persistentVolumeReclaimPolicy,STATUS:.status.phase"
run kubectl delete pvc data-postgres-0 -n shop
sleep 10
run "kubectl get pv -o custom-columns=NAME:.metadata.name,CLAIM:.spec.claimRef.name,STATUS:.status.phase"
