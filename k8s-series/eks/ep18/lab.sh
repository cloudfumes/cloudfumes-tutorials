#!/usr/bin/env bash
# Kubernetes from Zero #18 — Amazon EKS: real output. Cleanup is a separate job (cleanup.sh) that always runs.
set -uo pipefail
cd "$(dirname "$0")"; T0=$(date +%s)
run(){ local s=$(date +%s); echo; echo "\$ $*"; eval "$@" 2>&1; local rc=$?; echo "# took $(( $(date +%s)-s ))s, at +$(( $(date +%s)-T0 ))s, exit $rc"; return $rc; }
now(){ echo "# +$(( $(date +%s)-T0 ))s $*"; }
P=/sandbox/
trust(){ echo "{\"Version\":\"2012-10-17\",\"Statement\":[{\"Effect\":\"Allow\",\"Principal\":{\"Service\":\"$1\"},\"Action\":[$2]}]}"; }

echo "## 0. Roles (our sandbox only allows roles under /sandbox/, so we make them first)"
CLUSTER_ROLE=$(aws iam create-role --path $P --role-name kartly-ep18-cluster --assume-role-policy-document "$(trust eks.amazonaws.com '"sts:AssumeRole","sts:TagSession"')" --query Role.Arn --output text) || exit 1
for a in AmazonEKSClusterPolicy AmazonEKSComputePolicy AmazonEKSBlockStoragePolicyV2 AmazonEKSLoadBalancingPolicy AmazonEKSNetworkingPolicy; do aws iam attach-role-policy --role-name kartly-ep18-cluster --policy-arn arn:aws:iam::aws:policy/$a || exit 1; done
NODE_ROLE=$(aws iam create-role --path $P --role-name kartly-ep18-node --assume-role-policy-document "$(trust ec2.amazonaws.com '"sts:AssumeRole"')" --query Role.Arn --output text) || exit 1
for a in AmazonEKSWorkerNodeMinimalPolicy AmazonEC2ContainerRegistryPullOnly; do aws iam attach-role-policy --role-name kartly-ep18-node --policy-arn arn:aws:iam::aws:policy/$a || exit 1; done
aws iam put-role-policy --role-name kartly-ep18-cluster --policy-name pass-node-role --policy-document "{\"Version\":\"2012-10-17\",\"Statement\":[{\"Effect\":\"Allow\",\"Action\":\"iam:PassRole\",\"Resource\":\"$NODE_ROLE\"}]}" || exit 1
export CLUSTER_ROLE NODE_ROLE; envsubst < cluster.yaml > /tmp/cluster.yaml; sleep 15

echo; echo "## 1. Create the cluster"
run cat cluster.yaml
run eksctl version
run eksctl create cluster -f /tmp/cluster.yaml || exit 1
run kubectl get nodes
run kubectl get pods -A
run kubectl get nodepools
run "aws eks describe-cluster --name kartly --query 'cluster.{status:status,version:version,autoMode:computeConfig.enabled}' --output table"

echo; echo "## 2. Put the shop online"
run cat shop.yaml
A=$(date +%s); run kubectl apply -f shop.yaml
for i in $(seq 60); do now "pods: $(kubectl get pods -l app=kartly-web --no-headers | awk '{print $3}' | sort | uniq -c | xargs) | nodes: $(kubectl get nodes --no-headers 2>/dev/null | awk '{print $2}' | sort | uniq -c | xargs)"; [ "$(kubectl get deploy kartly-web -o jsonpath='{.status.readyReplicas}')" = 2 ] && break; sleep 5; done
echo "# shop pods ready $(( $(date +%s)-A ))s after apply"
run kubectl get pods -o wide
run kubectl get nodes -L node.kubernetes.io/instance-type,topology.kubernetes.io/zone
run kubectl get nodeclaims
H=""; for i in $(seq 60); do H=$(kubectl get svc kartly-web -o jsonpath='{.status.loadBalancer.ingress[0].hostname}'); [ -n "$H" ] && break; sleep 5; done
run kubectl get svc kartly-web
for i in $(seq 90); do curl -sf -m 4 "http://$H" >/dev/null && break; sleep 5; done
echo "# shop answers on the internet $(( $(date +%s)-A ))s after apply"
run curl -s "http://$H"

echo; echo "## 3. The sale: 2 to 12 pods"
B=$(date +%s); run kubectl scale deploy kartly-web --replicas=12
for i in $(seq 80); do now "pods: $(kubectl get pods -l app=kartly-web --no-headers | awk '{print $3}' | sort | uniq -c | xargs) | nodes: $(kubectl get nodes --no-headers | awk '{print $2}' | sort | uniq -c | xargs)"; [ "$(kubectl get deploy kartly-web -o jsonpath='{.status.readyReplicas}')" = 12 ] && break; sleep 3; done
echo "# 12 pods ready $(( $(date +%s)-B ))s after scale"
run kubectl get nodes -L node.kubernetes.io/instance-type
run "kubectl get events --field-selector reason=Nominated --sort-by=.lastTimestamp | tail -4"
run "kubectl get events --field-selector reason=FailedScheduling --sort-by=.lastTimestamp | tail -3"

echo; echo "## 4. Pod Identity: refused, then allowed"
BUCKET=kartly-catalog-$GITHUB_RUN_ID; echo $BUCKET > /tmp/bucket
aws s3api create-bucket --bucket $BUCKET >/dev/null; echo '{"blue shirt": 799, "headphones": 1499}' | aws s3 cp - s3://$BUCKET/prices.json --quiet
run cat catalog.yaml; run kubectl apply -f catalog.yaml; kubectl rollout status deploy/catalog --timeout=240s >/dev/null
run kubectl exec deploy/catalog -- aws s3 cp s3://$BUCKET/prices.json -
CAT=$(aws iam create-role --path $P --role-name kartly-ep18-catalog --assume-role-policy-document "$(trust pods.eks.amazonaws.com '"sts:AssumeRole","sts:TagSession"')" --query Role.Arn --output text)
echo "{\"Version\":\"2012-10-17\",\"Statement\":[{\"Effect\":\"Allow\",\"Action\":\"s3:GetObject\",\"Resource\":\"arn:aws:s3:::$BUCKET/*\"}]}" > /tmp/read.json
run cat /tmp/read.json
aws iam put-role-policy --role-name kartly-ep18-catalog --policy-name read-catalog --policy-document file:///tmp/read.json; sleep 10
run aws eks create-pod-identity-association --cluster-name kartly --namespace default --service-account catalog --role-arn $CAT --query "'association.{serviceAccount:serviceAccount,namespace:namespace}'" --output table
sleep 15; run kubectl rollout restart deploy/catalog; kubectl rollout status deploy/catalog --timeout=240s >/dev/null; sleep 5
run kubectl exec deploy/catalog -- aws s3 cp s3://$BUCKET/prices.json -
run "kubectl exec deploy/catalog -- env | grep AWS_CONTAINER | sort"
run "kubectl exec deploy/catalog -- aws s3 rm s3://$BUCKET/prices.json"

echo; echo "## 5. The sale ends: back to 2 pods"
D=$(date +%s); run kubectl scale deploy kartly-web --replicas=2; LAST=""
for i in $(seq 60); do N="$(kubectl get nodes --no-headers | awk '{print $2}' | sort | uniq -c | xargs)"; [ "$N" != "$LAST" ] && { now "nodes: $N ($(( $(date +%s)-D ))s after scale down)"; LAST="$N"; }; sleep 8; done
run kubectl get nodes -L node.kubernetes.io/instance-type
echo; now "lab finished"
