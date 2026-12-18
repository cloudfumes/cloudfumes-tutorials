#!/usr/bin/env bash
# Kubernetes from Zero #23 — cost: right-sizing, consolidation, Spot. Real output on EKS Auto Mode. Cleanup is a separate job (cleanup.sh) that always runs.
set -uo pipefail
cd "$(dirname "$0")"; T0=$(date +%s)
run(){ local s=$(date +%s); echo; echo "\$ $*"; eval "$@" 2>&1; local rc=$?; echo "# took $(( $(date +%s)-s ))s, at +$(( $(date +%s)-T0 ))s, exit $rc"; return $rc; }
now(){ echo "# +$(( $(date +%s)-T0 ))s $*"; }
P=/sandbox/
trust(){ echo "{\"Version\":\"2012-10-17\",\"Statement\":[{\"Effect\":\"Allow\",\"Principal\":{\"Service\":\"$1\"},\"Action\":[$2]}]}"; }
declare -A PRICE
odprice(){ # on-demand Linux price per hour in us-east-1, from the AWS Price List API
  local t=$1; [ -n "${PRICE[$t]:-}" ] && { echo ${PRICE[$t]}; return; }
  local p=$(aws pricing get-products --region us-east-1 --service-code AmazonEC2 --filters \
    Type=TERM_MATCH,Field=instanceType,Value=$t Type=TERM_MATCH,Field=regionCode,Value=us-east-1 Type=TERM_MATCH,Field=operatingSystem,Value=Linux \
    Type=TERM_MATCH,Field=tenancy,Value=Shared Type=TERM_MATCH,Field=preInstalledSw,Value=NA Type=TERM_MATCH,Field=capacitystatus,Value=Used \
    --query 'PriceList[0]' --output text 2>/dev/null | python3 -c 'import sys,json
try:
  d=json.loads(sys.stdin.read()); od=list(d["terms"]["OnDemand"].values())[0]; print(list(od["priceDimensions"].values())[0]["pricePerUnit"]["USD"])
except Exception: print("?")')
  PRICE[$t]=$p; echo $p
}
nodes(){ # one line per node: name, type, capacity, zone, on-demand price
  local tot=0
  while read -r n t c z; do p=$(odprice $t); echo "#   $n  $t  $c  $z  on-demand \$$p/h"; tot=$(python3 -c "print(round($tot+(${p/\?/0}),4))"); done < <(kubectl get nodes --no-headers -o custom-columns=N:.metadata.name,T:.metadata.labels.node\\.kubernetes\\.io/instance-type,C:.metadata.labels.karpenter\\.sh/capacity-type,Z:.metadata.labels.topology\\.kubernetes\\.io/zone)
  echo "#   machines: $(kubectl get nodes --no-headers | wc -l), together \$$tot per hour on-demand (machines only)"
}
usage(){ # requested vs really used, for one app
  echo "# $1: requested per pod: cpu $(kubectl get deploy $1 -o jsonpath='{.spec.template.spec.containers[0].resources.requests.cpu}'), memory $(kubectl get deploy $1 -o jsonpath='{.spec.template.spec.containers[0].resources.requests.memory}')"
  run "kubectl top pods -l app=$1 --no-headers"
}

echo "## 0. Roles (our sandbox only allows roles under /sandbox/, so we make them first)"
CLUSTER_ROLE=$(aws iam create-role --path $P --role-name kartly-ep23-cluster --assume-role-policy-document "$(trust eks.amazonaws.com '"sts:AssumeRole","sts:TagSession"')" --query Role.Arn --output text) || exit 1
for a in AmazonEKSClusterPolicy AmazonEKSComputePolicy AmazonEKSBlockStoragePolicyV2 AmazonEKSLoadBalancingPolicy AmazonEKSNetworkingPolicy; do aws iam attach-role-policy --role-name kartly-ep23-cluster --policy-arn arn:aws:iam::aws:policy/$a || exit 1; done
NODE_ROLE=$(aws iam create-role --path $P --role-name kartly-ep23-node --assume-role-policy-document "$(trust ec2.amazonaws.com '"sts:AssumeRole"')" --query Role.Arn --output text) || exit 1
for a in AmazonEKSWorkerNodeMinimalPolicy AmazonEC2ContainerRegistryPullOnly; do aws iam attach-role-policy --role-name kartly-ep23-node --policy-arn arn:aws:iam::aws:policy/$a || exit 1; done
aws iam put-role-policy --role-name kartly-ep23-cluster --policy-name pass-node-role --policy-document "{\"Version\":\"2012-10-17\",\"Statement\":[{\"Effect\":\"Allow\",\"Action\":\"iam:PassRole\",\"Resource\":\"$NODE_ROLE\"}]}" || exit 1
export CLUSTER_ROLE NODE_ROLE; envsubst < cluster.yaml > /tmp/cluster.yaml; sleep 15
echo "# price check: m5.large on-demand \$$(odprice m5.large)/h"

echo; echo "## 1. Create the cluster"
run eksctl create cluster -f /tmp/cluster.yaml || exit 1
run kubectl get nodepools
run "kubectl get nodepool general-purpose -o jsonpath='{.spec.disruption}'; echo"

echo; echo "## 2. Before: every pod asks for 1 CPU and 2 GiB, to be safe"
run cat shop.yaml
A=$(date +%s); run kubectl apply -f shop.yaml
for i in $(seq 80); do [ "$(kubectl get deploy kartly-web -o jsonpath='{.status.readyReplicas}')" = 8 ] && break; sleep 5; done
echo "# 8 shop pods ready $(( $(date +%s)-A ))s after apply"
run kubectl get pods -o wide
nodes
run "kubectl get nodeclaims"
now "letting shoppers run 4 minutes so the measurements settle"; sleep 180
for i in $(seq 40); do kubectl top pods -l app=kartly-web >/dev/null 2>&1 && break; sleep 6; done; now "measurements available"
usage kartly-web
run "kubectl top nodes"
run "kubectl describe nodes | grep -A6 'Allocated resources' | grep -E 'cpu|memory'"

echo; echo "## 3. Right-size: ask for what the app really uses, plus room"
B=$(date +%s)
run "kubectl set resources deploy/kartly-web --requests=cpu=100m,memory=128Mi --limits=memory=256Mi"
kubectl rollout status deploy/kartly-web --timeout=300s >/dev/null; echo "# rollout done $(( $(date +%s)-B ))s after the change"
LAST=""; for i in $(seq 75); do N="$(kubectl get nodes --no-headers -o custom-columns=T:.metadata.labels.node\\.kubernetes\\.io/instance-type | sort | uniq -c | xargs)"; [ "$N" != "$LAST" ] && { now "machines: $N ($(( $(date +%s)-B ))s after the change)"; LAST="$N"; }; sleep 8; done
run kubectl get pods -o wide
nodes
run "kubectl get events -A --sort-by=.lastTimestamp | grep -iE 'disrupt|consolidat|underutil|empty' | tail -12"
sleep 60; for i in $(seq 30); do kubectl top pods -l app=kartly-web >/dev/null 2>&1 && break; sleep 6; done
usage kartly-web
run "kubectl get deploy kartly-web"

echo; echo "## 4. Spot machines for work that can wait"
run cat spot.yaml
C=$(date +%s); run kubectl apply -f spot.yaml
for i in $(seq 80); do [ "$(kubectl get deploy reports -o jsonpath='{.status.readyReplicas}')" = 4 ] && break; sleep 5; done
echo "# 4 report pods ready $(( $(date +%s)-C ))s after apply"
run "kubectl get pods -l app=reports -o wide"
nodes
SN=$(kubectl get nodes -l karpenter.sh/capacity-type=spot -o name | head -1); ST=$(kubectl get $SN -o jsonpath='{.metadata.labels.node\.kubernetes\.io/instance-type}'); SZ=$(kubectl get $SN -o jsonpath='{.metadata.labels.topology\.kubernetes\.io/zone}')
echo "# spot machine: $ST in $SZ, on-demand price \$$(odprice $ST)/h"
run "aws ec2 describe-spot-price-history --instance-types $ST --availability-zone $SZ --product-descriptions Linux/UNIX --max-items 1 --query 'SpotPriceHistory[0].{type:InstanceType,zone:AvailabilityZone,spotPrice:SpotPrice,since:Timestamp}' --output table"

echo; echo "## 5. A Spot machine is taken back (simulated: we delete its node claim, the same steps Karpenter follows on a real 2-minute notice)"
NC=$(kubectl get nodeclaims -l karpenter.sh/nodepool=spot -o name | head -1); OLD=${SN#node/}
D=$(date +%s); run "kubectl delete $NC --wait=false"
for i in $(seq 90); do R=$(kubectl get deploy reports -o jsonpath='{.status.readyReplicas}'); now "reports ready: ${R:-0}/4 | spot machines: $(kubectl get nodes -l karpenter.sh/capacity-type=spot --no-headers 2>/dev/null | awk '{print $1":"$2}' | xargs)"; [ "${R:-0}" = 4 ] && ! kubectl get node $OLD >/dev/null 2>&1 && break; sleep 5; done
echo "# all 4 report pods ready again $(( $(date +%s)-D ))s after the machine was taken"
run "kubectl get pods -l app=reports -o wide"
nodes
run "kubectl get deploy"
echo; now "lab finished"
