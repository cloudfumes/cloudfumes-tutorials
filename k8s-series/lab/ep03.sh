#!/usr/bin/env bash
# Episode 3 demo: what's inside a cluster, and what happens after one command. Real output.
set -uo pipefail
run() { echo "\$ $*"; eval "$@" 2>&1; echo; }
kubectl wait --for=condition=Ready nodes --all --timeout=180s >/dev/null
run kubectl get nodes -o wide
run kubectl get pods -n kube-system -o wide
run "kubectl get --raw='/readyz?verbose' | tail -4"
run "kubectl get pods -v=6 2>&1 | grep -E 'GET|Response' | sed -E 's/^.*\] //' | head -3"
run kubectl create deployment kartly-web --image=nginx:1.29 --replicas=2
kubectl rollout status deployment/kartly-web --timeout=180s >/dev/null
run "kubectl get events --sort-by=.metadata.creationTimestamp -o custom-columns=REASON:.reason,FROM:.source.component,OBJECT:.involvedObject.name,MESSAGE:.message | grep -i kartly | cut -c1-150"
run kubectl get deployment,replicaset,pods -l app=kartly-web
ETCD=$(kubectl get pods -n kube-system -l component=etcd -o jsonpath='{.items[0].metadata.name}')
run "kubectl exec -n kube-system $ETCD -- etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key get /registry/deployments/default --prefix --keys-only"
run "kubectl exec -n kube-system $ETCD -- etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key get /registry/pods/default --prefix --keys-only"
NODE=$(kubectl get pods -l app=kartly-web -o jsonpath='{.items[0].spec.nodeName}')
run "docker exec $NODE crictl ps --name nginx -o table | cut -c1-120"
run "docker exec $NODE systemctl is-active kubelet containerd"
run kubectl get componentstatuses 2>&1 | head -3
