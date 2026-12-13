#!/usr/bin/env bash
# Course episode 8: ConfigMaps, Secrets and namespaces. Real output.
set -uo pipefail
cd "$(dirname "$0")/kc08"
run() { echo "\$ $*"; eval "$@" 2>&1; echo; }
kubectl wait --for=condition=Ready nodes --all --timeout=180s >/dev/null
echo "##### PART 1: namespaces"
run kubectl get namespaces
run kubectl create namespace shop
echo "##### PART 2: ConfigMap"
run kubectl create configmap kartly-config -n shop --from-literal=SHOP_NAME=Kartly --from-literal=SALE_BANNER=\"20% off\"
run "kubectl get configmap kartly-config -n shop -o yaml | sed -n '/^data:/,/^kind:/p'"
echo "##### PART 3: Secret"
run kubectl create secret generic db-secret -n shop --from-literal=DATABASE_URL=postgres://kartly-db:5432/shop --from-literal=DB_PASSWORD=sup3r-s3cret
run "kubectl get secret db-secret -n shop -o yaml | sed -n '/^data:/,/^kind:/p'"
run "kubectl get secret db-secret -n shop -o jsonpath='{.data.DB_PASSWORD}' | base64 -d; echo"
echo "##### PART 4: use them"
run cat api.yaml
run kubectl apply -f api.yaml
kubectl rollout status deployment/kartly-api -n shop --timeout=120s >/dev/null; sleep 2
run kubectl get pods -n shop
run kubectl logs -n shop deployment/kartly-api
run kubectl exec -n shop deployment/kartly-api -- ls /etc/kartly
run kubectl exec -n shop deployment/kartly-api -- cat /etc/kartly/SALE_BANNER
echo
echo "##### PART 5: change a setting"
run "kubectl patch configmap kartly-config -n shop --type merge -p '{\"data\":{\"SALE_BANNER\":\"30% off\"}}'"
sleep 2
run "kubectl exec -n shop deployment/kartly-api -- sh -c 'echo env says: \$SALE_BANNER'"
for i in $(seq 1 45); do v=$(kubectl exec -n shop deployment/kartly-api -- cat /etc/kartly/SALE_BANNER 2>/dev/null); [ "$v" = "30% off" ] && break; sleep 3; done
run "kubectl exec -n shop deployment/kartly-api -- sh -c 'echo file says: \$(cat /etc/kartly/SALE_BANNER)'"
run kubectl rollout restart deployment/kartly-api -n shop
kubectl rollout status deployment/kartly-api -n shop --timeout=120s >/dev/null; sleep 2
run "kubectl exec -n shop deployment/kartly-api -- sh -c 'echo env says: \$SALE_BANNER'"
echo "##### PART 6: who can read Secrets, and where are they stored"
run kubectl auth can-i get secrets -n shop --as=system:serviceaccount:shop:default
run kubectl auth can-i get secrets -n shop
CERTS="--endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key"
run "kubectl exec -n kube-system etcd-kartly-control-plane -- etcdctl $CERTS get /registry/secrets/shop/db-secret | strings | grep -E 'sup3r|postgres'"
echo "##### PART 7: namespaces keep things apart"
run kubectl create namespace dev
run kubectl create configmap kartly-config -n dev --from-literal=SHOP_NAME=Kartly-dev
run kubectl get configmaps -A --field-selector metadata.name=kartly-config
run kubectl get pods
run kubectl get pods -n shop --show-labels
