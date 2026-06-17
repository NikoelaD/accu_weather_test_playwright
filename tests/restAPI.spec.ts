// tests/api.spec.ts
import { test, expect } from "@playwright/test";

test("GET /posts/1 should return correct data", async ({ request }) => {
  const response = await request.get(
    "https://jsonplaceholder.typicode.com/posts/1",
  );

  // Check status
  expect(response.status()).toBe(200);

  // Parse JSON
  const body = await response.json();

  // Assertions
  expect(body).toHaveProperty("id", 1);
  expect(body).toHaveProperty("userId");
  expect(body).toHaveProperty("title");
});

// tests/ui-api.spec.ts
test("UI shows correct post title", async ({ page, request }) => {
  // 1. Get API data
  const response = await request.get(
    "https://jsonplaceholder.typicode.com/posts/1",
  );
  const post = await response.json();

  // 2. Go to a demo site
  await page.goto("https://jsonplaceholder.typicode.com/");

  // 3. Validate something (example: title contains expected text)
  await expect(page).toHaveTitle(/JSONPlaceholder/);

  // 4. Use API data in assertion logic
  expect(post.title).toBeDefined();
});

test("POST /posts should create a new post", async ({ request }) => {
  const response = await request.post(
    "https://jsonplaceholder.typicode.com/posts",
    {
      data: {
        title: "My test post",
        body: "This is a test",
        userId: 1,
      },
    },
  ); // make a POST request to the API endpoint with JSON data

  expect(response.status()).toBe(201); // check that the response status code is 201 (Created)

  const body = await response.json(); // extract response body as JSON

  expect(body.title).toBe("My test post"); // body contains the title we sent in the request
  expect(body.body).toBe("This is a test");
});

test("listing all resources", async ({ request }) => {
  const response = await request.get(
    "https://jsonplaceholder.typicode.com/posts",
  ); // make a GET request to the API endpoint

  const body = await response.json(); // extract response body as JSON
  console.log(body);
  console.log("Response status:", response.status()); // contains the HTTP status code of the response
  expect(body).toHaveProperty("title"); // validate that the response contains a 'title' property
});
