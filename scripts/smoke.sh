#!/usr/bin/env bash
# Builds the image, starts it, sends one made-up message from a second container and
# expects it in the queue. The network is internal, so no message leaves this computer.
set -euo pipefail
# Bellows passes no DOCKER_HOST or DOCKER_CONTEXT. This check starts its own small Docker
# machine and deletes it afterwards, so it never touches another one that is running.
# The process ID keeps two runs from sharing, and deleting, one machine.
vm=postfix-check-$$
# Set before the start, so a machine that only half started is deleted too.
trap 'colima delete --force --data "$vm" >/dev/null 2>&1 || colima delete --force "$vm"' EXIT
colima start "$vm" --runtime docker --cpu 2 --memory 2 --disk 10 --activate=false
# Colima's folder differs between systems, so ask the context it made where the socket is.
DOCKER_HOST=$(docker context inspect "colima-$vm" --format '{{.Endpoints.docker.Host}}')
export DOCKER_HOST
docker build -q -t check .
docker network create --internal check >/dev/null
# The relay's name leads to a container with no mail server, so a refused connection shows that
# Postfix can look names up.
docker run -d --network check --network-alias sandbox.smtp.mailtrap.io --entrypoint sleep check 300 >/dev/null
docker run -d --name mail --network check check >/dev/null
# Postfix logs "daemon started" once it is listening.
for _ in {1..30}; do
  [[ $(docker logs mail 2>&1) == *"daemon started"* ]] && break
  [ "$(docker inspect -f '{{.State.Running}}' mail)" = true ] || break
  sleep 1
done
[[ $(docker logs mail 2>&1) == *"daemon started"* && $(docker inspect -f '{{.State.Running}}' mail) = true ]] ||
  { echo "Postfix is not running"; docker logs mail; exit 1; }
# The client prints each line it sends after "> "; brand/source/build.js draws the banner from that.
docker run --rm --network check --entrypoint bash check -c "
  exec 3<>/dev/tcp/mail/25; read -t 20 -r l <&3; echo \"\$l\"
  case \$l in 220*) ;; *) exit 1;; esac
  for c in 'HELO check' 'MAIL FROM:<a@example.com>' 'RCPT TO:<b@example.com>' 'DATA' \$'Subject: check\r\n\r\nhello\r\n.' 'QUIT'; do printf '%s\r\n' \"\$c\" >&3; printf '%b\n' \"\$c\" | sed 's/^/> /'; read -t 20 -r l <&3; echo \"\$l\"; case \$l in [23]*) ;; *) exit 1;; esac; done"
# The queue shows why a message waits only after the first delivery attempt.
for _ in {1..30}; do
  queue=$(docker exec mail postqueue -p)
  [[ $queue == *"Connection refused"* ]] && break
  sleep 1
done
echo "$queue"
[[ $queue == *b@example.com* && $queue == *"Connection refused"* ]]
