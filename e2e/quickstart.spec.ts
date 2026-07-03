import { test, expect } from "@playwright/test";

/**
 * Covers the QuickStart lead-capture popup: pick a plan, submit a phone
 * number (persisted via /api/lead), and hand off to WhatsApp.
 *
 * We stub /api/lead so the test doesn't depend on a database, and capture the
 * lead payload to assert the number + interest are sent.
 */
test.describe("QuickStart lead capture", () => {
  test("pick Netflix, submit number, reach success + WhatsApp handoff", async ({ page }) => {
    let leadBody: Record<string, unknown> | null = null;

    await page.route("**/api/lead", async (route) => {
      leadBody = route.request().postDataJSON();
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ ok: true, persisted: false }),
      });
    });

    await page.goto("/");

    // Popup appears on first visit (fresh context => not dismissed).
    const dialog = page.getByRole("dialog", { name: /quick start/i });
    await expect(dialog).toBeVisible({ timeout: 8000 });

    // Top-left tile is Netflix.
    await dialog.getByRole("button", { name: /netflix/i }).click();

    // Enter phone and reserve.
    await dialog.getByLabel(/whatsapp number/i).fill("9876543210");
    await dialog.getByRole("button", { name: /reserve my deal/i }).click();

    // Success state + the lead was posted with the right data.
    await expect(dialog.getByText(/reserved/i)).toBeVisible();
    expect(leadBody).toMatchObject({
      phone: "9876543210",
      interestType: "PRODUCT",
    });
    expect(String(leadBody?.interest)).toMatch(/netflix/i);

    // WhatsApp handoff points at the business number.
    const wa = dialog.getByRole("link", { name: /continue on whatsapp/i });
    await expect(wa).toHaveAttribute("href", /wa\.me\/919772880079/);
  });

  test("software tile drills into software plans", async ({ page }) => {
    await page.goto("/");
    const dialog = page.getByRole("dialog", { name: /quick start/i });
    await expect(dialog).toBeVisible({ timeout: 8000 });

    await dialog.getByRole("button", { name: /software & apps/i }).click();

    // Heading switches to the software step and lists software products.
    await expect(dialog.getByText(/choose a software plan/i)).toBeVisible();
    await expect(dialog.getByRole("button", { name: /canva|microsoft|notion|grammarly/i }).first()).toBeVisible();
  });
});
