// e2e/weight-list.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Weight List Functionality", () => {
  test.beforeEach(async ({ page }) => {
    // Set up window.confirm mock at browser context level
    await page.context().addInitScript(() => {
      window.confirm = () => {
        console.log("window.confirm called");
        return true;
      };
    });

    // Debug: Verify window.confirm is mocked
    await page.evaluate(() => {
      console.log("window.confirm is mocked:", typeof window.confirm === "function");
    });

    // Debug: Log all network requests
    page.on("request", (request) => {
      console.log("Network request:", {
        url: request.url(),
        method: request.method(),
        headers: request.headers(),
        body: request.postData(),
      });
    });
  });

  test("should display weight measurements when logged in", async ({ page }) => {
    // Mock the tRPC login request
    await page.route("**/trpc/login*", async (route) => {
      if (route.request().method() === "POST") {
        console.log("MSW login request:", {
          url: route.request().url(),
          method: route.request().method(),
          body: await route.request().postData(),
        });
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          headers: {
            "Access-Control-Allow-Origin": "http://localhost:5173",
            "Access-Control-Allow-Credentials": "true",
          },
          body: JSON.stringify([
            {
              id: 0,
              result: {
                data: {
                  id: "test-user-id",
                  email: "testuser@example.com",
                },
              },
            },
          ]),
        });
      } else {
        await route.continue();
      }
    });

    // Mock the tRPC weight.getWeights request with a single item
    await page.route("**/trpc/weight.getWeights*", async (route) => {
      if (route.request().method() === "GET") {
        const headers = await route.request().allHeaders();
        console.log("MSW weight.getWeights headers:", headers);
        if (headers["authorization"] !== "Bearer test-user-id") {
          await route.fulfill({
            status: 401,
            contentType: "application/json",
            headers: {
              "Access-Control-Allow-Origin": "http://localhost:5173",
              "Access-Control-Allow-Credentials": "true",
            },
            body: JSON.stringify([
              {
                id: 0,
                error: {
                  message: "Unauthorized: User must be logged in",
                  code: -32001,
                  data: {
                    code: "UNAUTHORIZED",
                    httpStatus: 401,
                    path: "weight.getWeights",
                  },
                },
              },
            ]),
          });
        } else {
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            headers: {
              "Access-Control-Allow-Origin": "http://localhost:5173",
              "Access-Control-Allow-Credentials": "true",
            },
            body: JSON.stringify([
              {
                result: {
                  data: [
                    {
                      id: "1",
                      weightKg: 70.5,
                      note: "Morning weigh-in",
                      createdAt: "2025-08-20T10:00:00Z",
                    },
                  ],
                },
              },
            ]),
          });
        }
      } else {
        await route.continue();
      }
    });

    // Navigate to the home page and log in
    await page.goto("/");
    await expect(
      page.getByPlaceholder("Enter your email for login")
    ).toBeVisible({ timeout: 5000 });

    await page
      .getByPlaceholder("Enter your email for login")
      .fill("testuser@example.com");
    await page
      .getByPlaceholder("Enter your password for login")
      .fill("password123");

    await Promise.all([
      page.waitForResponse(
        (resp) => {
          console.log("Login response:", {
            url: resp.url(),
            status: resp.status(),
            headers: resp.headers(),
          });
          return resp.url().includes("trpc/login") && resp.status() === 200;
        },
        { timeout: 30000 }
      ),
      page.getByRole("button", { name: "Login" }).click(),
    ]);

    await expect(page.getByText("Login successful!")).toBeVisible({
      timeout: 20000,
    });
    await expect(page.getByRole("button", { name: "Logout" })).toBeVisible({
      timeout: 20000,
    });

    // Navigate to the weights list
    await page.getByRole("link", { name: "Weights" }).click();
    await expect(
      page.getByRole("heading", { name: "Weight Measurements" })
    ).toBeVisible({ timeout: 5000 });

    // Verify the weight table is displayed with a single item
    await expect(page.getByRole("table")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText("Weight (kg)")).toBeVisible();
    await expect(page.getByText("Note")).toBeVisible();
    await expect(page.getByText("Date")).toBeVisible();
    await expect(page.getByText("70.5")).toBeVisible();
    await expect(page.getByText("Morning weigh-in")).toBeVisible();
    await expect(page.getByText(/20\/08\/2025/)).toBeVisible();
  });

  test("should redirect to home when not logged in", async ({ page }) => {
    // Mock the tRPC weight.getWeights request to return unauthorized
    await page.route("**/trpc/weight.getWeights*", async (route) => {
      if (route.request().method() === "GET") {
        await route.fulfill({
          status: 401,
          contentType: "application/json",
          headers: {
            "Access-Control-Allow-Origin": "http://localhost:5173",
            "Access-Control-Allow-Credentials": "true",
          },
          body: JSON.stringify([
            {
              id: 0,
              error: {
                message: "Unauthorized: User must be logged in",
                code: -32001,
                data: {
                  code: "UNAUTHORIZED",
                  httpStatus: 401,
                  path: "weight.getWeights",
                },
              },
            },
          ]),
        });
      } else {
        await route.continue();
      }
    });

    // Navigate directly to the weights page
    await page.goto("/weights");

    // Verify redirect to home
    await expect(
      page.getByPlaceholder("Enter your email for login")
    ).toBeVisible({ timeout: 5000 });
    await expect(page.getByText("User Management")).toBeVisible({
      timeout: 5000,
    });
    await expect(
      page.getByRole("heading", { name: "Weight Measurements" })
    ).not.toBeVisible({ timeout: 5000 });
  });

  test("should delete a weight measurement when delete button is clicked", async ({ page }) => {
    // Mock state for weights to simulate deletion
    let weights = [
      {
        id: "1",
        weightKg: 70.5,
        note: "Morning weigh-in",
        createdAt: "2025-08-20T10:00:00Z",
      },
    ];

    // Mock the tRPC login request
    await page.route("**/trpc/login*", async (route) => {
      if (route.request().method() === "POST") {
        console.log("MSW login request:", {
          url: route.request().url(),
          method: route.request().method(),
          body: await route.request().postData(),
        });
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          headers: {
            "Access-Control-Allow-Origin": "http://localhost:5173",
            "Access-Control-Allow-Credentials": "true",
          },
          body: JSON.stringify([
            {
              id: 0,
              result: {
                data: {
                  id: "test-user-id",
                  email: "testuser@example.com",
                },
              },
            },
          ]),
        });
      } else {
        await route.continue();
      }
    });

    // Mock the tRPC weight.getWeights request
    await page.route("**/trpc/weight.getWeights*", async (route) => {
      if (route.request().method() === "GET") {
        const headers = await route.request().allHeaders();
        console.log("MSW weight.getWeights headers:", headers);
        if (headers["authorization"] !== "Bearer test-user-id") {
          await route.fulfill({
            status: 401,
            contentType: "application/json",
            headers: {
              "Access-Control-Allow-Origin": "http://localhost:5173",
              "Access-Control-Allow-Credentials": "true",
            },
            body: JSON.stringify([
              {
                id: 0,
                error: {
                  message: "Unauthorized: User must be logged in",
                  code: -32001,
                  data: {
                    code: "UNAUTHORIZED",
                    httpStatus: 401,
                    path: "weight.getWeights",
                  },
                },
              },
            ]),
          });
        } else {
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            headers: {
              "Access-Control-Allow-Origin": "http://localhost:5173",
              "Access-Control-Allow-Credentials": "true",
            },
            body: JSON.stringify([
              {
                result: { data: weights },
              },
            ]),
          });
        }
      } else {
        await route.continue();
      }
    });

    // Mock the tRPC weight.delete request
    await page.route("**/trpc/weight.delete*", async (route) => {
      if (route.request().method() === "POST") {
        const body = await route.request().postData();
        console.log("Caught weight.delete request:", {
          url: route.request().url(),
          method: route.request().method(),
          body,
          headers: await route.request().allHeaders(),
        });
        weights = []; // Simulate deletion
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          headers: {
            "Access-Control-Allow-Origin": "http://localhost:5173",
            "Access-Control-Allow-Credentials": "true",
          },
          body: JSON.stringify([
            {
              id: 0,
              result: {
                data: { id: "1" },
              },
            },
          ]),
        });
      } else {
        await route.continue();
      }
    });

    // Navigate to the home page and log in
    await page.goto("/");
    await expect(
      page.getByPlaceholder("Enter your email for login")
    ).toBeVisible({ timeout: 5000 });

    await page
      .getByPlaceholder("Enter your email for login")
      .fill("testuser@example.com");
    await page
      .getByPlaceholder("Enter your password for login")
      .fill("password123");

    await Promise.all([
      page.waitForResponse(
        (resp) => {
          console.log("Login response:", {
            url: resp.url(),
            status: resp.status(),
            headers: resp.headers(),
          });
          return resp.url().includes("trpc/login") && resp.status() === 200;
        },
        { timeout: 30000 }
      ),
      page.getByRole("button", { name: "Login" }).click(),
    ]);

    await expect(page.getByText("Login successful!")).toBeVisible({
      timeout: 20000,
    });
    await expect(page.getByRole("button", { name: "Logout" })).toBeVisible({
      timeout: 20000,
    });

    // Navigate to the weights list
    await page.getByRole("link", { name: "Weights" }).click();
    await expect(
      page.getByRole("heading", { name: "Weight Measurements" })
    ).toBeVisible({ timeout: 5000 });

    // Verify initial weight (single item)
    await expect(page.getByText("70.5")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText("Morning weigh-in")).toBeVisible();
    await expect(page.getByText(/20\/08\/2025/)).toBeVisible();

    // Debug: Log DOM state and button attributes
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll("button"));
      console.log(
        "All buttons:",
        buttons.map((b) => ({
          text: b.textContent,
          ariaLabel: b.getAttribute("aria-label"),
          disabled: b.hasAttribute("disabled"),
        }))
      );
      console.log(
        "DOM before delete:",
        document.querySelector(".weight-list")?.outerHTML
      );
    });

    // Select the delete button for the single weight
    const deleteButton = page.getByRole("button", {
      name: "Delete weight measurement from 20/08/2025",
    });
    await expect(deleteButton).toBeVisible({ timeout: 5000 });
    await expect(deleteButton).toBeEnabled({ timeout: 5000 });

    // Debug: Verify window.confirm mock before click
    await page.evaluate(() => {
      console.log("window.confirm before click:", typeof window.confirm === "function");
    });

    // Click and wait for responses
    await Promise.all([
      page.waitForResponse(
        (resp) => {
          const url = resp.url();
          const isMatch =
            url.includes("trpc/weight.delete?batch=1") && resp.status() === 200;
          console.log("Delete response check:", {
            url,
            status: resp.status(),
            headers: resp.headers(),
            isMatch,
          });
          return isMatch;
        },
        { timeout: 30000 }
      ),
      page.waitForResponse(
        (resp) => {
          const url = resp.url();
          const isMatch =
            url.includes("trpc/weight.getWeights") && resp.status() === 200;
          console.log("GetWeights response check:", {
            url,
            status: resp.status(),
            headers: resp.headers(),
            isMatch,
          });
          return isMatch;
        },
        { timeout: 30000 }
      ),
      deleteButton.click(),
    ]);

    // Debug: Log DOM state after clicking
    await page.evaluate(() => {
      console.log(
        "DOM after delete:",
        document.querySelector(".weight-list")?.outerHTML
      );
    });

    // Verify the weight is removed and empty state is shown
    await expect(page.getByText("70.5")).not.toBeVisible({ timeout: 5000 });
    await expect(page.getByText("Morning weigh-in")).not.toBeVisible();
    await expect(page.getByText(/20\/08\/2025/)).not.toBeVisible();
    await expect(page.getByText("No weight measurements found")).toBeVisible({
      timeout: 5000,
    });

    // Take screenshot for debugging
    await page.screenshot({
      path: "test-weight-list-delete.png",
      fullPage: true,
    });
  });
});