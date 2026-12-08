const WebSocket = require("ws");

const USERS = 10; // start small, increase gradually
const sessionKeys = Array.from(
  { length: USERS },
  (_, i) => `SESSION_KEY_${i}`, // replace with real keys
);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createUser(sessionKey, id) {
  const url = `wss://dev-pod.games.amusnet.io/?sessionKey=${sessionKey}`;

  const ws = new WebSocket(url);

  ws.on("open", () => {
    console.log(`User ${id} connected`);
  });

  ws.on("message", (data) => {
    const text = data.toString();

    if (text.startsWith("{")) {
      const msg = JSON.parse(text);

      if (msg?.payload?.activePlayersCount !== undefined) {
        console.log(
          `User ${id} → activePlayersCount:`,
          msg.payload.activePlayersCount,
        );
      }
    }
  });

  ws.on("error", (err) => {
    console.log(`User ${id} error:`, err.message);
  });

  ws.on("close", (code, reason) => {
    console.log(
      `User ${id} closed → code: ${code}, reason: ${reason.toString()}`,
    );
  });
}

async function run() {
  for (let i = 0; i < USERS; i++) {
    createUser(sessionKeys[i], i);

    // ✅ slow ramp-up to avoid 503
    await sleep(300);
  }

  console.log("All users started");
}

run();
