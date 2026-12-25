Draws brand/banner.png and brand/banner.gif from what scripts/smoke.sh prints: the made-up message
one container sends to the mail server, and the server's queue afterwards.

build.js runs that check, which starts its own Colima machine and deletes it. The network is
internal, no port is published, and no mail leaves this computer.

Needs Colima, the Docker CLI, Node, ffmpeg and a Chrome or headless shell.

  cd brand/source
  npm ci
  CHROME=/path/to/chrome node build.js

Banner: 1600 x 800, shown at 800 wide.
Colors: paper F7F5FF, ink 211B42, muted 615A7E, rule DDD7F4, violet 5145DD.
Badges in the README: flat-square, label 211B42, value and logo DDD7F4.
avatar.png is the Daily Coding Problem organisation's unchanged avatar.
