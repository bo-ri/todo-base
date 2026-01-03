import net from "node:net";

const host = process.argv[2];
const port = Number(process.argv[3]);
const timeoutMs = Number(process.argv[4] ?? 60_000);

if (!host || !Number.isFinite(port)) {
  console.error("Usage: node scripts/wait-for-port.mjs <host> <port> [timeoutMs]");
  process.exit(1);
}

const start = Date.now();

async function sleep(ms) {
  await new Promise((r) => setTimeout(r, ms));
}

async function canConnect() {
  return await new Promise((resolve) => {
    const socket = net.createConnection({ host, port });
    socket.setTimeout(1000);
    socket.on("connect", () => {
      socket.end();
      resolve(true);
    });
    socket.on("timeout", () => {
      socket.destroy();
      resolve(false);
    });
    socket.on("error", () => {
      resolve(false);
    });
  });
}

while (Date.now() - start < timeoutMs) {
  // eslint-disable-next-line no-await-in-loop
  const ok = await canConnect();
  if (ok) {
    process.exit(0);
  }
  // eslint-disable-next-line no-await-in-loop
  await sleep(500);
}

console.error(`Timed out waiting for ${host}:${port}`);
process.exit(1);
