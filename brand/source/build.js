// Runs the mail check and draws what it printed into the banner.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer-core');

const root = path.join(__dirname, '../..');
const out = path.join(__dirname, 'out');

// The check gets only these from the shell, so it cannot reach a Docker machine the shell points at.
const env = Object.fromEntries(['PATH', 'HOME', 'TMPDIR'].filter((k) => process.env[k]).map((k) => [k, process.env[k]]));

function run() {
  const printed = execFileSync('bash', ['scripts/smoke.sh'], { cwd: root, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
  fs.writeFileSync(path.join(out, 'check.log'), printed);
  const lines = printed.replaceAll('\r', '').split('\n');

  // From the server's greeting to its goodbye; lines the check sent start with "> ".
  const from = lines.findIndex((l) => l.startsWith('220 '));
  const to = lines.findIndex((l) => l.startsWith('221 '));
  const queue = lines.findIndex((l) => l.startsWith('-Queue ID-'));
  if (from < 0 || to < from || queue < 0) throw new Error(`The check printed something unexpected. See ${out}/check.log`);

  return {
    session: lines.slice(from, to + 1),
    // The reason under a queued message is about delivering it, which this run does not try for real.
    queue: lines.slice(queue).filter((l) => l && !l.trim().startsWith('(')),
  };
}

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const font = (file) => pathToFileURL(require.resolve(file)).href;
const css = `
@font-face{font-family:LibreFranklin;src:url(${pathToFileURL(path.join(__dirname, 'LibreFranklin.ttf')).href});font-weight:100 900}
@font-face{font-family:GM;src:url(${font('@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2')});font-weight:100 900}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1600px;height:800px;background:#FFCDB8;color:#17121F;font-family:LibreFranklin;overflow:hidden;position:relative;-webkit-font-smoothing:antialiased}
.box{position:absolute;inset:0;border:4px solid #17121F}
.left{position:absolute;left:56px;top:48px;width:392px;bottom:108px}
.org{display:flex;align-items:center;gap:20px;font-size:22px;font-weight:500}
.org img{width:58px;height:58px;display:block;margin:-7px}
.name{font-size:50px;font-weight:800;letter-spacing:-.035em;line-height:1.08;margin-top:22px;text-wrap:balance}
.sub{font-size:26px;line-height:1.25;color:#17121F;margin-top:12px;text-wrap:balance}
.rule{height:4px;background:#17121F;margin:22px 0 18px}
.item{height:62px;display:flex;align-items:center;font-size:31px;font-weight:500;color:#17121F;padding-left:20px;margin-left:-4px;white-space:nowrap}
.item.on{background:#5145DD;color:#fff;font-weight:700;box-shadow:inset 0 0 0 4px #17121F}
.win{position:absolute;left:484px;top:40px;width:1076px;height:644px;overflow:hidden;background:#17121F}
.bar{height:60px;display:flex;align-items:center;padding:0 28px;font:500 23px GM;color:#fff;border-bottom:2px solid #3B3366;white-space:pre}
.bar b{color:#A79FF8;font-weight:600}
.mono{padding:18px 28px;font:400 21.8px/33px GM;color:#EDEAFB;white-space:pre}
.sent{color:#A79FF8}
.entry{position:absolute;left:56px;bottom:48px;display:flex}
.entry i{width:46px;height:46px;margin:0 -4px 0 0;border:4px solid #17121F;background:#fff;font:800 29px/38px LibreFranklin;text-align:center}
.entry i:last-child{background:linear-gradient(#fff,#fff) 50% 78%/52% 4px no-repeat #5145DD}
.cap{position:absolute;left:484px;width:1076px;top:706px;text-align:center;font-size:31px;font-weight:500;letter-spacing:-.005em}
`;

const colored = (line) => (line.startsWith('> ') ? `<span class="sent">${escape(line)}</span>` : escape(line));

const items = (printed) => [
  {
    label: 'Accepts mail',
    caption: 'Takes a message from a second container on its network',
    bar: '<b>SMTP</b> second container → mail:25',
    lines: printed.session,
  },
  {
    label: 'Holds it in the queue',
    caption: 'Keeps the accepted message in its queue',
    bar: '<b>$ </b>postqueue -p',
    lines: printed.queue,
  },
];

const page = (list, index, shown) => `<!doctype html><meta charset="utf-8"><style>${css}</style><div class="box"></div>
<div class="left"><div class="org"><img src="../avatar.png">Daily Coding Problem</div><div class="name">Postfix Mail Server</div>
<div class="sub">Postfix in a Docker container</div><div class="rule"></div>
${list.map((item, i) => `<div class="item${i === index ? ' on' : ''}">${item.label}</div>`).join('')}</div><div class="entry"><i>P</i><i>O</i><i>S</i><i>T</i><i>F</i><i>I</i><i></i></div>
<div class="win"><div class="bar">${list[index].bar}</div><div class="mono">${list[index].lines.slice(0, shown).map(colored).join('\n')}</div></div>
<div class="cap">${list[index].caption}</div>`;

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const list = items(run());

  let total = 0;
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME, args: ['--allow-file-access-from-files', '--hide-scrollbars'] });
  try {
    const tab = await browser.newPage();
    await tab.setViewport({ width: 1600, height: 800 });
    const shot = async (index, shown, file) => {
      const html = path.join(out, 'banner.html');
      fs.writeFileSync(html, page(list, index, shown));
      await tab.goto(pathToFileURL(html).href, { waitUntil: 'load' });
      await tab.evaluate(() => document.fonts.ready);
      const clipped = await tab.evaluate(() => {
        const box = (s) => document.querySelector(s).getBoundingClientRect();
        const wide = (s) => document.querySelector(s).scrollWidth > document.querySelector(s).clientWidth;
        return [
          box('.item:last-child').bottom > box('.left').bottom && 'menu',
          (wide('.cap') || document.querySelector('.cap').scrollHeight > 60) && 'caption',
          wide('.bar') && 'window bar',
          (wide('.mono') || box('.mono').bottom > box('.win').bottom) && 'window text',
        ].filter(Boolean);
      });
      if (clipped.length) throw new Error(`Clipped in state ${index}: ${clipped.join(', ')}`);
      await tab.screenshot({ path: file });
    };

    // The still shows the whole conversation, which says more than the queue's one entry.
    await shot(0, list[0].lines.length, path.join(root, 'brand/banner.png'));

    let frames = '';
    let count = 0;
    let last;
    for (const [i, item] of list.entries()) {
      for (const [part, seconds] of [[0.2, 0.5], [0.45, 0.5], [0.7, 0.5], [1, 3]]) {
        last = `${String(count++).padStart(2, '0')}.png`;
        await shot(i, Math.ceil(part * item.lines.length), path.join(out, last));
        frames += `file '${last}'\nduration ${seconds}\n`;
        total += seconds;
      }
    }
    // ffmpeg's concat reader ignores the last duration unless the frame is listed again.
    fs.writeFileSync(path.join(out, 'frames.txt'), `${frames}file '${last}'\n`);
  } finally {
    await browser.close();
  }
  // The repeated last frame would hold for its duration again, so the GIF is cut at the sum.
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-i', path.join(out, 'frames.txt'), '-vf',
    'fps=10,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle',
    '-t', String(total), path.join(root, 'brand/banner.gif')]);
})();
