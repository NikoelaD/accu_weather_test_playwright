import { test, expect } from "@playwright/test";

test("should receive websocket init_game message", async ({ page }) => {
  const messages: string[] = [];

  page.on("websocket", (ws) => {
    ws.on("framereceived", (event) => {
      messages.push(event.payload);
    });
  });

  await page.goto(
    "https://dev.games.amusnet.io/?gin=3400&pCode=Dev_LC_Phoenix_RJ_Portal_EUR&pn=PhoenixNiki&dev=true",
  ); // page that opens WS

  await page.waitForTimeout(3000);

  expect(messages.length).toBeGreaterThan(0);
  expect(messages.some((msg) => msg.includes("init_game"))).toBeTruthy();
});

test("should receive websocket GIN2", async ({ page }) => {
  const messages: any[] = [];

  page.on("websocket", (ws) => {
    ws.on("framereceived", (event) => {
      const payload = event.payload;

      // only attempt to parse likely JSON
      if (typeof payload === "string" && payload.trim().startsWith("{")) {
        const parsed = JSON.parse(payload);
        messages.push(parsed);
      }
    });
  });

  await page.goto(
    "https://dev.games.amusnet.io/?gin=3400&pCode=Dev_LC_Phoenix_RJ_Portal_EUR&pn=PhoenixNiki&dev=true",
  );

  await page.waitForTimeout(3000);
  expect(messages.length).toBeGreaterThan(0);

  const hasGIN5120 = messages.some(
    (msg) =>
      Array.isArray(msg.gameList) &&
      msg.gameList.some((game: any) => game.gameIdentificationNumber === 5120),
  );

  expect(hasGIN5120).toBeTruthy();
});

test("active player counter", async ({ page }) => {
  const messages: any[] = [];

  page.on("websocket", (ws) => {
    ws.on("framereceived", (event) => {
      const payload = event.payload;

      // only attempt to parse likely JSON
      if (typeof payload === "string" && payload.trim().startsWith("{")) {
        const parsed = JSON.parse(payload);
        messages.push(parsed);
      }
    });
    console.log("Messages", messages);
  });

  await page.goto(
    "https://dev.games.amusnet.io/?gin=3400&pCode=Dev_LC_Phoenix_RJ_Portal_EUR&pn=PhoenixNiki&dev=true",
  );

  await page.waitForTimeout(4000);
  expect(messages.length).toBeGreaterThan(0);

  const messageWithPlayers = messages.find(
    (msg) => msg.payload?.activePlayersCount !== undefined,
  );

  expect(messageWithPlayers).toBeTruthy();

  const count = messageWithPlayers!.payload.activePlayersCount;

  expect(count).toBeGreaterThan(0);
});

test("NBM", async ({ page }) => {
  const messages: any[] = [];

  page.on("websocket", (ws) => {
    ws.on("framereceived", (event) => {
      const payload = event.payload;

      // only attempt to parse likely JSON
      if (typeof payload === "string" && payload.trim().startsWith("{")) {
        const parsed = JSON.parse(payload);
        messages.push(parsed);
      }
    });
    console.log("Messages", messages);
  });

  await page.goto(
    "https://dev.games.amusnet.io/?gin=3400&pCode=Dev_LC_Phoenix_RJ_Portal_EUR&pn=PhoenixNiki&dev=true",
  );

  await page.waitForTimeout(4000);
  // expect(messages.length).toBeGreaterThan(0);

  const messageWithPlayers = messages.find(
    (msg) => msg.payload?.state !== undefined,
  );
  console.log("Message with state", messageWithPlayers);
  expect(messageWithPlayers).toMatchObject({ payload: { state: "NMB" } });
});
