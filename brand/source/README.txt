Draws brand/banner.png and brand/banner.gif from what scripts/smoke.sh prints: the made-up message
one container sends to the mail server, and the server's queue afterwards.

build.js runs that check, which starts its own Colima machine and deletes it. The network is
internal, no port is published, and no mail leaves this computer.

Needs Colima, the Docker CLI, Node, ffmpeg and a Chrome or headless shell.

  cd brand/source
  npm ci
  CHROME=/path/to/chrome node build.js

Banner: 1600 x 800, shown at 800 wide.
Colors: paper FFCDB8, ink 17121F, violet 5145DD.
Badges in the README: flat-square, label 17121F, value and logo FFCDB8.
avatar.png is the Daily Coding Problem organisation's avatar.
The Libre Franklin font is under the SIL Open Font License, in LibreFranklin-OFL.txt.
