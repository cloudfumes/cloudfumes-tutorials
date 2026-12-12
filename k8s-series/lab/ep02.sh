#!/usr/bin/env bash
# Episode 2 demo: build, run, inspect and share a container image. Real output.
set -uo pipefail
cd "$(dirname "$0")/ep02-app"
run() { echo "\$ $*"; eval "$@" 2>&1; echo; }
docker pull -q node:22 >/dev/null; docker pull -q node:22-alpine >/dev/null
run docker version --format "'{{.Server.Version}}'"
run cat Dockerfile
run "docker build -q -t kartly-web:1.0 ."
run docker run -d --name kartly -p 8080:3000 kartly-web:1.0
sleep 2
run curl -s localhost:8080
run docker ps --format "'table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}'"
run docker logs kartly
run docker exec kartly whoami
run "docker history kartly-web:1.0 --format 'table {{.CreatedBy}}\t{{.Size}}' | cut -c1-90"
run "docker build -q -f Dockerfile.big -t kartly-web:big ."
run docker images kartly-web --format "'table {{.Repository}}:{{.Tag}}\t{{.Size}}'"
run docker exec kartly ls /app
docker rm -f kartly >/dev/null
docker run -d --name registry -p 5000:5000 registry:2 >/dev/null; sleep 2
run docker tag kartly-web:1.0 localhost:5000/kartly-web:1.0
run "docker push localhost:5000/kartly-web:1.0 | tail -3"
run docker rmi localhost:5000/kartly-web:1.0 kartly-web:1.0
run "docker pull localhost:5000/kartly-web:1.0 | tail -2"
run docker run -d --name kartly2 -p 8081:3000 localhost:5000/kartly-web:1.0
sleep 2
run curl -s localhost:8081
