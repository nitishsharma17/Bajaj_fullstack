import { execSync } from "node:child_process";
import os from "node:os";

const port = process.argv[2] || "3001";

function freePortWindows(targetPort) {
  try {
    const output = execSync(`netstat -ano | findstr :${targetPort}`, { encoding: "utf8" });
    const pids = new Set();

    for (const line of output.split("\n")) {
      if (!line.includes("LISTENING")) continue;
      const pid = line.trim().split(/\s+/).at(-1);
      if (pid && pid !== "0") pids.add(pid);
    }

    for (const pid of pids) {
      try {
        execSync(`taskkill /PID ${pid} /F`, { stdio: "ignore" });
        console.log(`Freed port ${targetPort} (stopped PID ${pid})`);
      } catch {
        // Process may have already exited.
      }
    }
  } catch {
    // Port already free.
  }
}

function freePortUnix(targetPort) {
  try {
    execSync(`lsof -ti:${targetPort} | xargs kill -9 2>/dev/null`, { stdio: "ignore", shell: true });
    console.log(`Freed port ${targetPort}`);
  } catch {
    // Port already free.
  }
}

if (os.platform() === "win32") {
  freePortWindows(port);
} else {
  freePortUnix(port);
}
