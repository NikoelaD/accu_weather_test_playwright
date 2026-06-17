import { test, expect } from "@playwright/test";

test("simulate opened tabs", async ({ browser }) => {
  const context = await browser.newContext();

  const pages = [];
  let activePlayersCount: number | undefined;

  for (let i = 0; i < 50; i++) {
    const page = await context.newPage();

    page.on("websocket", (ws) => {
      ws.on("framereceived", (event) => {
        const payload = event.payload;

        if (typeof payload === "string" && payload.startsWith("{")) {
          const parsed = JSON.parse(payload);

          if (parsed?.payload?.activePlayersCount !== undefined) {
            activePlayersCount = parsed.payload.activePlayersCount;
          }
        }
      });
    });

    await page.goto(
      "https://dev.games.amusnet.io/?gin=5100&pCode=Dev_LC_Phoenix_RJ_Portal_EUR&dev=true",
    );

    pages.push(page);

    console.log(`Opened tab ${i + 1}`);
  }

  // give WS time to stabilize AFTER all tabs are open
  await new Promise((r) => setTimeout(r, 40000));

  console.log("Final Active Players Count:", activePlayersCount);

  expect(activePlayersCount).toBeDefined();
});
