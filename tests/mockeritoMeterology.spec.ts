import { test, expect } from "@playwright/test";

test.describe("Mockerito Meteorology API Tests", () => {
  test("GET /posts/1 should return correct data", async ({ request }) => {
    const response = await request.get(
      "https://sandbox.mockerito.com/meteorology/api/weather/airquality",
    );

    expect(response.status()).toBe(200);

    const body = await response.json();
    console.log(body);
    expect(body.data[0]).toHaveProperty("aqi");
    expect(body.data[0].aqi).toBeLessThan(100);
    expect(body.data[0]).toHaveProperty("cityName", "New York");
  });

  test("POST login with invalid credentials", async ({ request }) => {
    const response = await request.post(
      "https://sandbox.mockerito.com/api/auth/login",
      {
        data: {
          username: "test",
          password: "123456",
        },
      },
    );

    const body = await response.json();
    console.log(body);
    expect(response.status()).toBe(401);
  });

  test("POST login with correct credentials, which are missing", async ({
    request,
  }) => {
    const response = await request.post(
      "https://sandbox.mockerito.com/api/auth/login",
      {
        data: {},
      },
    );

    const body = await response.json();
    console.log(body);
    expect(response.status()).toBe(200);
  });

  test("POST login with null credentials", async ({ request }) => {
    const response = await request.post(
      "https://sandbox.mockerito.com/api/auth/login",
      {
        data: { username: null, password: null },
      },
    );

    const body = await response.json();
    console.log(body);
    expect(response.status()).toBe(400);
  });

  test("Get all users", async ({ request }) => {
    const response = await request.get(
      "https://sandbox.mockerito.com/api/users",
    );
    const body = await response.json();
    console.log(body);
    expect(response.status()).toBe(200);
  });

  test("Add new user", async ({ request }) => {
    const response = await request.post(
      "https://sandbox.mockerito.com/api/users",
      {
        data: {
          id: 1, //id needs to be a random int, because the api will assign the next free one
          email: "balalalala2@abv.bg",
          username: "b2alalalala",
          password: "123456",
          firstName: "Bala",
          lastName: "Lalala",
          phone: "0888888888",
          address: {
            city: "Varna",
            street: "Vladislav Varnenchik",
            number: 1,
            zipcode: "9000",
            geolocation: {
              lat: "27.0",
              long: "30.0",
            },
          },
        },
      },
    );
    const body = await response.json();
    console.log(body);
    expect(response.status()).toBe(201);
    expect(body).toHaveProperty("id");
  });

  test("Change user data", async ({ request }) => {
    const response = await request.put(
      "https://sandbox.mockerito.com/api/users/896",
      {
        data: {
          id: 1,
          email: "changedto@example.com",
          username: "changedto",
          password: "123456",
          firstName: "Changed",
          lastName: "User",
          phone: "0888888888",
          address: {
            city: "Sofia",
            street: "Vitoshka",
            number: 1,
            zipcode: "1000",
            geolocation: {
              lat: "42.0",
              long: "23.0",
            },
          },
        },
      },
    );
    const body = await response.json();
    console.log(body);
    expect(response.status()).toBe(200);
    expect(body).toHaveProperty("email", "changedto@example.com");
  });

  test("Delete user", async ({ request }) => {
    const response = await request.delete(
      "https://sandbox.mockerito.com/api/users/896",
    );
    console.log("Delete response status:", response.status());
    expect(response.status()).toBe(200);
    await request
      .get("https://sandbox.mockerito.com/api/users/896")
      .then((res) => {
        console.log("Get after delete status:", res.status());
        expect(res.status()).toBe(404);
      });
  });
});
