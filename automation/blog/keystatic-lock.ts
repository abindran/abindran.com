import { mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const lockPath = "/tmp/abindran-keystatic-e2e.lock";
const staleMs = 180_000;

function pidAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function clearStaleLock(): void {
  try {
    const raw = readFileSync(lockPath, "utf8").trim();
    const [pidText, startedText] = raw.split(":");
    const pid = Number(pidText);
    const started = Number(startedText);
    const stale =
      !Number.isFinite(pid) ||
      pid <= 0 ||
      !Number.isFinite(started) ||
      started <= 0 ||
      !pidAlive(pid) ||
      Date.now() - started > staleMs;
    if (stale) {
      unlinkSync(lockPath);
    }
  } catch {
    void lockPath;
  }
}

/**
 * Runs Keystatic Playwright work with exclusive access to the shared local
 * content tree and Astro Keystatic API.
 *
 * @param run - The test body to run while holding the lock.
 */
export async function withKeystaticLock<T>(run: () => Promise<T>): Promise<T> {
  mkdirSync(dirname(lockPath), { recursive: true });
  const started = Date.now();
  for (;;) {
    try {
      writeFileSync(lockPath, `${String(process.pid)}:${String(Date.now())}`, {
        flag: "wx",
      });
      break;
    } catch {
      clearStaleLock();
      if (Date.now() - started > 120_000) {
        throw new Error("keystatic e2e lock timeout");
      }
      await new Promise((resolve) => {
        setTimeout(resolve, 100);
      });
    }
  }
  try {
    return await run();
  } finally {
    try {
      unlinkSync(lockPath);
    } catch {
      void lockPath;
    }
  }
}
