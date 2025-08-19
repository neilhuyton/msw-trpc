// e2e/login.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Login Functionality', () => {
  test('should log in successfully with valid credentials', async ({ page }) => {
    // Mock the tRPC login request using Playwright's route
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

    // Navigate to the home page
    await page.goto('/');

    // Wait for the login form to be visible
    await expect(page.getByPlaceholder('Enter your email for login')).toBeVisible({ timeout: 5000 });

    // Fill in login form
    await page.getByPlaceholder('Enter your email for login').fill('testuser@example.com');
    await page.getByPlaceholder('Enter your password for login').fill('password123');

    // Click login button and wait for any POST request
    await Promise.all([
      page.waitForResponse(
        (resp) => resp.request().method() === 'POST' && resp.url().includes('trpc'),
        { timeout: 20000 }
      ),
      page.getByRole('button', { name: 'Login' }).click(),
    ]);

    // Verify login success by checking for Logout button and success message
    await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible({ timeout: 20000 });
    await expect(page.getByText('Login successful!')).toBeVisible({ timeout: 20000 });
  });

  test('should display error message with invalid credentials', async ({ page }) => {
    // Mock the tRPC login request with an error response for invalid credentials
    await page.route('**/trpc/login**', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify([
            {
              id: 0,
              error: {
                message: 'Invalid email or password',
                code: -32001,
                data: { code: 'UNAUTHORIZED', httpStatus: 401, path: 'login' },
              },
            },
          ]),
        });
      } else {
        await route.continue();
      }
    });

    // Navigate to the home page
    await page.goto('/');

    // Wait for the login form to be visible
    await expect(page.getByPlaceholder('Enter your email for login')).toBeVisible({ timeout: 5000 });

    // Fill in login form with invalid credentials
    await page.getByPlaceholder('Enter your email for login').fill('wronguser@example.com');
    await page.getByPlaceholder('Enter your password for login').fill('wrongpassword');

    // Click login button and wait for any POST request
    await Promise.all([
      page.waitForResponse(
        (resp) => resp.request().method() === 'POST' && resp.url().includes('trpc'),
        { timeout: 20000 }
      ),
      page.getByRole('button', { name: 'Login' }).click(),
    ]);

    // Verify error message is displayed
    await expect(page.getByText('Login failed: Invalid email or password')).toBeVisible({ timeout: 20000 });

    // Verify login did not succeed (no Logout button or success message)
    await expect(page.getByRole('button', { name: 'Logout' })).not.toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Login successful!')).not.toBeVisible({ timeout: 5000 });
  });
});