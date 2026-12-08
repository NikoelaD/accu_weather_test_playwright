import { test, expect } from "@playwright/test";
import { links } from "./config/links";
import { defineConfig, devices } from "@playwright/test";

test("simulate opened tabs", async ({ browser }) => {
  const context = await browser.newContext();

  let activePlayersCount: number | undefined;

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

  await page.goto(links.gml);
  console.log("Final Active Players Count:", activePlayersCount);
  expect(activePlayersCount).toBeDefined();
  expect(activePlayersCount).toBeGreaterThan(0);
});

test("open game and click play on the welcome splash", async ({ page }) => {
  await page.goto(links.gml);
  const gameFrame = page.frameLocator('iframe[name="gameIframe"]');
  await gameFrame
    .getByLabel("Welcome splash", { exact: true })
    .getByRole("button", { name: "PLAY" })
    .click();
  await expect(
    gameFrame.getByLabel("Welcome splash", { exact: true }),
  ).toBeHidden();
  await expect(gameFrame.getByRole("button", { name: "PLAY" })).toBeVisible();
});

test("verify welcome splash text is correct", async ({ page }) => {
  const gameFrame = page.frameLocator('iframe[name="gameIframe"]');
  const bonusGameText = gameFrame.getByText("Hold & Win Bonus Game with");
  const roundSpinsText = gameFrame.getByText("Each round is 5 spins, with");
  const wildText = gameFrame.getByText("Trigger the Expanding WILD");
  const nuggetText = gameFrame.getByText("Chase all 4 Jackpots — Mini,");
  const rowText = gameFrame.getByText("Unlock new rows in the Bonus");
  const luckyText = gameFrame.getByText("Get more Bonus Game features");
  const welcomeSplashSlideButton = gameFrame.getByRole("button", {
    name: "Next slide",
  });

  await page.goto(links.gml);
  await bonusGameText.waitFor({ state: "visible", timeout: 10000 });

  //first page
  await expect(bonusGameText).toBeVisible();
  await expect(roundSpinsText).toBeVisible();
  await expect(wildText).toBeVisible();
  await expect(bonusGameText).toHaveText(
    "Hold & Win Bonus Game with MULTI, MYSTERY and COLLECT features",
  );
  await expect(roundSpinsText).toHaveText(
    "Each round is 5 spins, with your total bet split equally across them",
  );
  await expect(wildText).toHaveText(
    "Trigger the Expanding WILD and boost your Base Game wins!",
  );
  //second page
  await welcomeSplashSlideButton.click();
  await expect(nuggetText).toBeVisible();
  await expect(rowText).toBeVisible();
  await expect(luckyText).toBeVisible();
  await expect(nuggetText).toHaveText(
    "Chase all 4 Jackpots — Mini, Minor, Major & Grand!",
  );
  await expect(rowText).toHaveText(
    "Unlock new rows in the Bonus Game for bigger and better wins!",
  );
  await expect(luckyText).toHaveText(
    "Get more Bonus Game features with LUCKY SYMBOL",
  );
});

test("verify welcomeSplash dont show again button is working", async ({
  page,
}) => {
  const gameFrame = page.frameLocator('iframe[name="gameIframe"]');
  const welcomeSplashPlayButton = gameFrame
    .getByLabel("Welcome splash", { exact: true })
    .getByRole("button", { name: "PLAY" });
  const playButton = gameFrame.getByRole("button", { name: "PLAY" });
  const placeBetButton = gameFrame.locator(
    ".relative.cursor-pointer.rounded-full.text-white",
  );
  const spinCounterButton = gameFrame.locator(
    "//button[@aria-label='Spin counter']//span",
  );

  await page.goto(links.gml);
});

test("open game -> click play button place bet -> spin counter", async ({
  page,
}) => {
  const gameFrame = page.frameLocator('iframe[name="gameIframe"]');
  const welcomeSplashPlayButton = gameFrame
    .getByLabel("Welcome splash", { exact: true })
    .getByRole("button", { name: "PLAY" });
  const playButton = gameFrame.getByRole("button", { name: "PLAY" });
  const placeBetButton = gameFrame.locator(
    ".relative.cursor-pointer.rounded-full.text-white",
  );
  const spinCounterButton = gameFrame.locator(
    "//button[@aria-label='Spin counter']//span",
  );

  await page.goto(links.gml);
  await welcomeSplashPlayButton.click();
  await playButton.click({ force: true });
  await placeBetButton.click();
  await expect(spinCounterButton).toHaveText("5", { timeout: 25000 });
});

test("spin counter goes to 0 after 5 spins", async ({ page }) => {
  const gameFrame = page.frameLocator('iframe[name="gameIframe"]');

  const spinCounterButton = gameFrame.getByRole("button", {
    name: "Spin counter",
  });

  const welcomeSplashPlayButton = gameFrame
    .getByLabel("Welcome splash", { exact: true })
    .getByRole("button", { name: "PLAY" });
  const playButton = gameFrame.getByRole("button", { name: "PLAY" });
  const placeBetButton = gameFrame.locator(
    ".relative.cursor-pointer.rounded-full.text-white",
  );
  const disabledPlayButton = gameFrame.locator(
    "//div[contains(@class, 'cursor-not-allowed') and contains(@class, 'opacity-50')]//button[@name='PLAY']",
  );

  await page.goto(links.gml);
  await welcomeSplashPlayButton.click();
  await playButton.click({ force: true });
  await disabledPlayButton.waitFor({ state: "detached" });
  await placeBetButton.click();
  await spinCounterButton.waitFor({ state: "visible" });
  let previousValue = Number(await spinCounterButton.textContent());

  for (let i = 1; i <= 5; i++) {
    const currentValue = await expect
      .poll(
        async () => {
          const text = await spinCounterButton.textContent();
          return Number(text);
        },
        { timeout: 25000 },
      )
      .not.toBe(previousValue);

    const newValue = Number(await spinCounterButton.textContent());

    expect(newValue).toBe(previousValue - 1);

    previousValue = newValue;
  }

  expect(previousValue).toBe(0);
});

test("no spin counter after 5 spins", async ({ page }) => {
  const gameFrame = page.frameLocator('iframe[name="gameIframe"]');

  const spinCounterButton = gameFrame.getByRole("button", {
    name: "Spin counter",
  });

  const welcomeSplashPlayButton = gameFrame
    .getByLabel("Welcome splash", { exact: true })
    .getByRole("button", { name: "PLAY" });
  const playButton = gameFrame.getByRole("button", { name: "PLAY" });
  const placeBetButton = gameFrame.locator(
    ".relative.cursor-pointer.rounded-full.text-white",
  );
  const disabledPlayButton = gameFrame.locator(
    "//div[contains(@class, 'cursor-not-allowed') and contains(@class, 'opacity-50')]//button[@name='PLAY']",
  );

  await page.goto(links.gml);
  await welcomeSplashPlayButton.click();
  await playButton.click({ force: true });
  await disabledPlayButton.waitFor({ state: "detached" });
  await placeBetButton.click();
  await spinCounterButton.waitFor({ state: "visible" });
  let previousValue = Number(await spinCounterButton.textContent());

  for (let i = 1; i <= 5; i++) {
    const currentValue = await expect
      .poll(
        async () => {
          const text = await spinCounterButton.textContent();
          return Number(text);
        },
        { timeout: 25000 },
      )
      .not.toBe(previousValue);

    const newValue = Number(await spinCounterButton.textContent());

    expect(newValue).toBe(previousValue - 1);

    previousValue = newValue;
  }

  expect(previousValue).toBe(0);
  await expect(spinCounterButton).toBeHidden();
  await expect(playButton).toBeVisible();
}); // not working

test("Wait for end of round splash", async ({ page }) => {
  const gameFrame = page.frameLocator('iframe[name="gameIframe"]');
  const endOfRoundSplash = gameFrame.locator("//img[@alt='End of Round']");

  const welcomeSplashPlayButton = gameFrame
    .getByLabel("Welcome splash", { exact: true })
    .getByRole("button", { name: "PLAY" });

  await page.goto(links.gml);
  await welcomeSplashPlayButton.click();
  await endOfRoundSplash.waitFor({ state: "attached", timeout: 160000 });
  await expect(endOfRoundSplash).toBeVisible();
});

test("bet slider is visible and can be interacted with", async ({
  page,
}) => {});
