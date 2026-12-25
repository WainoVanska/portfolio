// Records the karu card's clips and posters from a running karu demo.
//
//   In the karu repo:  KARU_DEMO=1 npx vite build && npx vite preview --port 4391
//   Here:              node scripts/record-karu.mjs [desktop|phone] [demo address]
//
// Needs Chrome and ffmpeg. The demo runs slowed down while it is recorded and the clip is sped up again,
// so motion stays smooth. The camera only moves and scales the demo's own phones; nothing in them is drawn here.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { openPage, sleep } from "./cdp.mjs";

const cut = process.argv[2] === "phone" ? "phone" : "desktop";
const address = process.argv[3] ?? "http://localhost:4391";
const media = join(dirname(fileURLToPath(import.meta.url)), "../public/media");
const SLOW = 3;

// Camera positions: scale, and the phone's y (in its own pixels) at the top of the picture. The bottom 35% of the
// card is under the title's scrim, so everything that matters stays above it.
const cuts = {
  desktop: {
    width: 1280, height: 800, center: 393, poster: "karu_poster.jpg", clip: "karu_showcase.mp4",
    home: [0.92, -28], buttons: [0.95, 262], study: [0.95, 140], collection: [0.95, -24],
  },
  phone: {
    width: 720, height: 900, center: 190, poster: "karu_poster_phone.jpg", clip: "karu_showcase_phone.mp4",
    home: [1.24, 118], buttons: [1.1, 262], study: [1.1, 180], collection: [1.2, 60],
  },
};
const shot = cuts[cut];

// The window is always computer-sized, because the demo changes its layout on narrow ones; the picture is cut from it.
const page = await openPage({ width: 1280, height: 900 });
const clip = { x: 0, y: 0, width: shot.width, height: shot.height, scale: 1 };
const frames = mkdtempSync(join(tmpdir(), "karu-frames-"));
try {
  // A spring morning, so the clip doesn't depend on the day it was recorded.
  await page.goto(`${address}/?now=2027-04-01T10:00`);
  await page.run("document.fonts.ready.then(() => true)");
  await page.run(`(() => {
    const style = document.createElement('style');
    style.textContent = \`
      .dp-phones { position: fixed !important; inset: 0; z-index: 99999; zoom: 1 !important; background: #151a16; overflow: hidden; }
      .dp-phone { position: absolute; top: 0; transition: transform 900ms cubic-bezier(.65,0,.25,1); box-shadow: 0 0 0 1px #ffffff24 !important; }
      .dp-phone:nth-child(1) { left: 0; }
      .dp-phone:nth-child(2) { left: 406px; transform-origin: -406px 0; }
      .dp-phone:nth-child(1) { transform-origin: 0 0; }
      ${cut === "phone" ? ".dp-phone:nth-child(2) { display: none; }" : ""}
      .tap { position: fixed; z-index: 100000; width: 54px; height: 54px; margin: -27px; border-radius: 50%; background: #ffffff66; border: 2px solid #ffffffcc; box-shadow: 0 0 0 1px #0003; pointer-events: none; animation: tap 520ms ease-out both; }
      @keyframes tap { 0% { opacity: 0; transform: scale(1.5) } 35% { opacity: 1; transform: scale(.85) } 100% { opacity: 0; transform: scale(1.15) } }
    \`;
    document.head.append(style);
    window.camera = (scale, y) => document.querySelectorAll('.dp-phone').forEach(phone => {
      phone.style.transform = 'translate(' + (${shot.width / 2} - ${shot.center} * scale) + 'px,' + (-y * scale) + 'px) scale(' + scale + ')';
    });
  })()`);

  const camera = ([scale, y]) => page.run(`camera(${scale}, ${y})`);
  const find = (text, inPhone) => `[...document.querySelectorAll('${inPhone ? ".dp-phone:first-child " : ""}button')]
    .find(button => button.textContent.trim().endsWith(${JSON.stringify(text)}) || button.textContent.trim().startsWith(${JSON.stringify(text)}))`;
  const press = async (text, inPhone) => {
    const ok = await page.run(`(() => { const button = ${find(text, inPhone)}; button?.click(); return Boolean(button); })()`);
    if (!ok) throw new Error(`No "${text}" button: has the demo changed?`);
  };
  const wait = (ms) => sleep(ms * SLOW);
  const tap = async (text) => {
    await page.run(`(() => {
      const box = ${find(text, true)}?.getBoundingClientRect(); if (!box) return;
      const dot = document.createElement('i'); dot.className = 'tap';
      dot.style.left = box.left + box.width / 2 + 'px'; dot.style.top = box.top + box.height / 2 + 'px';
      document.body.append(dot); setTimeout(() => dot.remove(), ${600 * SLOW});
    })()`);
    await wait(200);
    await press(text, true);
  };

  for (let tries = 0; !(await page.run(`Boolean(${find("Home", false)})`)); tries++) {
    if (tries > 50) throw new Error("The demo did not open.");
    await sleep(100);
  }
  await press("Home", false);
  await camera(shot.home);
  await sleep(2500);
  writeFileSync(join(frames, "poster.png"), await page.screenshot({ clip }));

  await page.send("Animation.enable");
  await page.send("Animation.setPlaybackRate", { playbackRate: 1 / SLOW });

  let recording = true;
  const times = [];
  const recorder = (async () => {
    while (recording) {
      const at = performance.now();
      const { data } = await page.send("Page.captureScreenshot", { format: "jpeg", quality: 95, clip, optimizeForSpeed: true });
      writeFileSync(join(frames, `${String(times.length).padStart(5, "0")}.jpg`), Buffer.from(data, "base64"));
      times.push(at);
    }
  })();

  await wait(1700);
  await camera(shot.buttons);
  await wait(1050);
  await tap("Study");
  await camera(shot.study);
  await wait(1250);
  for (const pause of [1100, 750, 650]) {
    await tap("Show answer");
    await wait(pause);
    await tap("Good");
    await wait(700);
  }
  await press("Collection", false);
  await camera(shot.collection);
  await wait(500);
  await press("Words", true);
  await wait(1500);
  await tap("Stats");
  await wait(1700);
  await press("Home", false);
  await camera(shot.home);
  await wait(1100);
  recording = false;
  await recorder;

  const list = times.slice(0, -1).map((at, i) =>
    `file '${String(i).padStart(5, "0")}.jpg'\nduration ${((times[i + 1] - at) / 1000 / SLOW).toFixed(5)}`).join("\n");
  writeFileSync(join(frames, "list.txt"), list);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-i", join(frames, "list.txt"),
    "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-movflags", "+faststart", "-an", join(media, shot.clip)]);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", join(frames, "poster.png"), "-pix_fmt", "yuvj420p", "-q:v", "3", join(media, shot.poster)]);
  const seconds = (times.at(-1) - times[0]) / 1000 / SLOW;
  console.log(`${shot.clip}: ${seconds.toFixed(1)} s, ${(times.length / seconds).toFixed(0)} frames recorded per second`);
} finally {
  await page.close();
  rmSync(frames, { recursive: true, force: true });
}
