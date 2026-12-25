// A small headless Chrome driver over the DevTools protocol, so recording needs no extra packages.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CHROME =
  process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function openPage({ width, height, scale = 1, mobile = false }) {
  const profile = mkdtempSync(join(tmpdir(), "portfolio-record-"));
  const chrome = spawn(
    CHROME,
    [
      "--headless=new",
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      "--no-first-run",
      "--mute-audio",
      "--hide-scrollbars",
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  );

  const port = await new Promise((resolve, reject) => {
    let log = "";
    chrome.stderr.on("data", (chunk) => {
      log += chunk;
      const match = log.match(/ws:\/\/127\.0\.0\.1:(\d+)/);
      if (match) resolve(match[1]);
    });
    chrome.on("error", reject);
    chrome.on("exit", () => reject(new Error(`Chrome closed early: ${log}`)));
  });

  const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const socket = new WebSocket(
    targets.find((target) => target.type === "page").webSocketDebuggerUrl
  );
  await new Promise((resolve) => (socket.onopen = resolve));

  let id = 0;
  const waiting = new Map();
  const listeners = new Map();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) {
      const { resolve, reject } = waiting.get(message.id);
      waiting.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    } else {
      listeners.get(message.method)?.(message.params);
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      waiting.set(++id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: scale,
    mobile,
  });

  const run = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) {
      throw new Error(
        exceptionDetails.exception?.description ?? exceptionDetails.text
      );
    }
    return result.value;
  };

  return {
    send,
    run,
    on: (method, listener) => listeners.set(method, listener),
    goto: async (url) => {
      const loaded = new Promise((resolve) =>
        listeners.set("Page.loadEventFired", resolve)
      );
      await send("Page.navigate", { url });
      await loaded;
    },
    screenshot: async (options = {}) =>
      Buffer.from(
        (await send("Page.captureScreenshot", { format: "png", ...options }))
          .data,
        "base64"
      ),
    close: async () => {
      const exited = new Promise((resolve) => chrome.once("exit", resolve));
      void send("Browser.close"); // The answer may never come: the connection closes with Chrome.
      await exited;
      try {
        rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
      } catch {
        // Windows can hold a file a little longer. The folder is in the system's temporary files.
      }
    },
  };
}
