import { test, expect } from "@playwright/test";

test("GET /posts/1 should return correct data", async ({ request }) => {
  const response = await request.get(
    "https://dotesthere.com/api/users?page=1&limit=10",
  );

  // Check status
  expect(response.status()).toBe(200);
  // Parse JSON
  const body = await response.json();
  expect(body).toHaveProperty("page"); // validate that the response contains a 'page' property
  expect(body.data[1]).toHaveProperty("email");
  expect(body.data[0].email).toBe("ankur.automation@dotesthere.com");
});

test("POST /posts should create a new post", async ({ request }) => {
  const response = await request.post("https://dotesthere.com/api/users", {
    data: {
      email: "newuser@dotesthere.com",
      first_name: "New",
      job: "QA Engineer",
    },
  });

  const body = await response.json(); // extract response body as JSON
  console.log(body);
  expect(response.status()).toBe(201); // check that the response status code is 201 (Created)
  expect(body.data).toHaveProperty("email");
  expect(body.data.email).toBe("newuser@dotesthere.com");

  const getResp = await request.get(
    "https://dotesthere.com/api/users?page=1&limit=10",
  );
  const getBody = await getResp.json();
  console.log(getBody);
});

test("Delete user", async ({ request }) => {
  const getResp = await request.get(
    "https://dotesthere.com/api/users?page=1&limit=10",
  );
  const getBody = await getResp.json();
  console.log(getBody);

  const response = await request.delete("https://dotesthere.com/api/users/1");
  expect(response.status()).toBe(204); // check that the response status code is 204 (No Content)
  const getRespAfterDelete = await request.get(
    "https://dotesthere.com/api/users?page=1&limit=10",
  );
  const getBodyAfterDelete = await getRespAfterDelete.json();
  console.log(getBodyAfterDelete);
});

test("Update user", async ({ request }) => {
  const response = await request.put("https://dotesthere.com/api/users/1", {
    data: {
      email: "newtestemail",
      first_name: "Updated",
      last_name: "User",
      avatar: "Senior QA Engineer",
    },
  });
  const getRespAfterDelete = await request.get(
    "https://dotesthere.com/api/users",
  );
  const getBodyAfterDelete = await getRespAfterDelete.json();
  console.log(getBodyAfterDelete);
});
