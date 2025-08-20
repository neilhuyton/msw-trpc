// e2e/weight-list.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Weight List Functionality', () => {
  test('should display weight measurements when logged in', async ({ page }) => {
    // Mock the tRPC login request
    await page.route('**/trpc/login**', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([
            {
              id: 0,
              result: {
                data: {
                  id: 'test-user-id',
                  email: 'testuser@example.com',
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
    await page.route('**/trpc/weight.getWeights**', async (route) => {
      if (route.request().method() === 'GET') {
        const headers = await route.request().allHeaders();
        console.log('MSW weight.getWeights headers:', headers); // Debug log
        if (headers['authorization'] !== 'Bearer test-user-id') {
          await route.fulfill({
            status: 401,
            contentType: 'application/json',
            body: JSON.stringify([
              {
                id: 0,
                error: {
                  message: 'Unauthorized: User must be logged in',
                  code: -32001,
                  data: { code: 'UNAUTHORIZED', httpStatus: 401, path: 'weight.getWeights' },
                },
              },
            ]),
          });
        } else {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify([
              {
                result: {
                  data: [
                    {
                      id: '1',
                      weightKg: 70.5,
                      note: 'Morning weigh-in',
                      createdAt: '2025-08-20T10:00:00Z',
                    },
                    {
                      id: '2',
                      weightKg: 71.0,
                      note: 'Evening weigh-in',
                      createdAt: '2025-08-19T18:00:00Z',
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
    await page.goto('/');
    await expect(page.getByPlaceholder('Enter your email for login')).toBeVisible({ timeout: 5000 });

    await page.getByPlaceholder('Enter your email for login').fill('testuser@example.com');
    await page.getByPlaceholder('Enter your password for login').fill('password123');

    await Promise.all([
      page.waitForResponse((resp) => resp.url().includes('trpc/login') && resp.status() === 200, { timeout: 20000 }),
      page.getByRole('button', { name: 'Login' }).click(),
    ]);

    await expect(page.getByText('Login successful!')).toBeVisible({ timeout: 20000 });
    await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible({ timeout: 20000 });

    // Navigate to the weights list
    await page.getByRole('link', { name: 'Weights' }).click();
    await expect(page.getByRole('heading', { name: 'Weight Measurements' })).toBeVisible({ timeout: 5000 });

    // Verify the weight table is displayed
    await expect(page.getByRole('table')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Weight (kg)')).toBeVisible();
    await expect(page.getByText('Note')).toBeVisible();
    await expect(page.getByText('Date')).toBeVisible();
    await expect(page.getByText('70.5')).toBeVisible();
    await expect(page.getByText('Morning weigh-in')).toBeVisible();
    await expect(page.getByText(/71(\.0)?/)).toBeVisible(); // Match either "71" or "71.0"
    await expect(page.getByText('Evening weigh-in')).toBeVisible();
    await expect(page.getByText(/20\/08\/2025/)).toBeVisible(); // Use regex for date
    await expect(page.getByText(/19\/08\/2025/)).toBeVisible();
  });

  test('should redirect to home when not logged in', async ({ page }) => {
    // Mock the tRPC weight.getWeights request to return unauthorized
    await page.route('**/trpc/weight.getWeights**', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify([
            {
              id: 0,
              error: {
                message: 'Unauthorized: User must be logged in',
                code: -32001,
                data: { code: 'UNAUTHORIZED', httpStatus: 401, path: 'weight.getWeights' },
              },
            },
          ]),
        });
      } else {
        await route.continue();
      }
    });

    // Navigate directly to the weights page
    await page.goto('/weights');

    // Verify redirect to home
    await expect(page.getByPlaceholder('Enter your email for login')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('User Management')).toBeVisible({ timeout: 5000 });
    await expect(page.getByRole('heading', { name: 'Weight Measurements' })).not.toBeVisible({ timeout: 5000 });
  });
});