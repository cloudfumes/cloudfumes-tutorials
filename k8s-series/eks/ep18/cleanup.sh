#!/usr/bin/env bash
# Deletes ONLY what lab.sh makes: cluster "kartly", roles kartly-ep18-*, buckets kartly-catalog-*. Then checks.
set -uo pipefail
T0=$(date +%s); say(){ echo "# +$(( $(date +%s)-T0 ))s $*"; }
export AWS_PAGER=""
if aws eks describe-cluster --name kartly >/dev/null 2>&1; then
  VPC=$(aws eks describe-cluster --name kartly --query cluster.resourcesVpcConfig.vpcId --output text)
  aws eks update-kubeconfig --name kartly >/dev/null
  kubectl delete svc kartly-web --ignore-not-found --timeout=180s; kubectl delete deploy --all --timeout=60s
  for i in $(seq 40); do [ -z "$(aws elbv2 describe-load-balancers --query "LoadBalancers[?VpcId=='$VPC'].LoadBalancerName" --output text)" ] && break; sleep 6; done; say "load balancer gone"
fi
for try in 1 2; do
  echo; echo "\$ eksctl delete cluster --name kartly --wait"
  eksctl delete cluster --name kartly --region us-east-1 --wait --disable-nodegroup-eviction 2>&1; say "attempt $try done"
  aws eks describe-cluster --name kartly >/dev/null 2>&1 || break; sleep 30
done
for s in $(aws cloudformation list-stacks --query "StackSummaries[?starts_with(StackName,'eksctl-kartly-') && StackStatus!='DELETE_COMPLETE'].StackName" --output text); do say "removing stack $s"; aws cloudformation delete-stack --stack-name $s; aws cloudformation wait stack-delete-complete --stack-name $s; done
for b in $(aws s3api list-buckets --query "Buckets[?starts_with(Name,'kartly-catalog-')].Name" --output text); do aws s3 rb s3://$b --force; done
for r in kartly-ep18-cluster kartly-ep18-node kartly-ep18-catalog; do
  aws iam get-role --role-name $r >/dev/null 2>&1 || continue
  for a in $(aws iam list-attached-role-policies --role-name $r --query 'AttachedPolicies[].PolicyArn' --output text); do aws iam detach-role-policy --role-name $r --policy-arn $a; done
  for a in $(aws iam list-role-policies --role-name $r --query 'PolicyNames[]' --output text); do aws iam delete-role-policy --role-name $r --policy-name $a; done
  aws iam delete-role --role-name $r && say "role $r deleted"
done
echo; echo "## Anything left?"
L=""; chk(){ local v; v=$("${@:2}" 2>&1 | grep -v '^None$' | xargs); echo "$1: ${v:-none}"; [ -n "$v" ] && L=1; }
chk clusters aws eks list-clusters --query clusters --output text
chk instances aws ec2 describe-instances --filters Name=instance-state-name,Values=pending,running,stopping,stopped --query 'Reservations[].Instances[].InstanceId' --output text
chk load-balancers aws elbv2 describe-load-balancers --query 'LoadBalancers[].LoadBalancerName' --output text
chk nat-gateways aws ec2 describe-nat-gateways --filter Name=state,Values=pending,available,deleting --query 'NatGateways[].NatGatewayId' --output text
chk public-ips aws ec2 describe-addresses --query 'Addresses[].AllocationId' --output text
chk volumes aws ec2 describe-volumes --query 'Volumes[].VolumeId' --output text
chk stacks aws cloudformation list-stacks --query "StackSummaries[?starts_with(StackName,'eksctl-kartly-') && StackStatus!='DELETE_COMPLETE'].StackName" --output text
chk networks aws ec2 describe-vpcs --filters Name=is-default,Values=false --query 'Vpcs[].VpcId' --output text
chk roles aws iam list-roles --path-prefix /sandbox/ --query 'Roles[].RoleName' --output text
say finished; [ -z "$L" ]
