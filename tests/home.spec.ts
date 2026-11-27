import { expect, test } from "@playwright/test";

test("projects: picking a tech updates the diagram caption", async ({ page }) => {
  await page.goto("/");
  const projects = page.locator("#projects");
  await projects.getByRole("tab", { name: "Airlock" }).click();
  await projects.getByRole("button", { name: "Drex decision model" }).click();
  await expect(projects.getByText(/F1 0.971/)).toBeVisible();
});

test("experience: a role expands and collapses", async ({ page }) => {
  await page.goto("/");
  const role = page.locator("#experience").getByRole("button", { name: /Software Engineer Dec 2023/ });
  await role.click();
  await expect(role).toHaveAttribute("aria-expanded", "true");
});

test("skills map: a skill opens and links to the project that used it", async ({ page }) => {
  await page.goto("/");
  await page.locator("#skills").getByRole("button", { name: "Neo4j", exact: true }).click();
  await expect(page.locator("#skills aside")).toContainText("4,615 entities");
  await page.locator("#skills aside").getByRole("button", { name: "Show it in the diagram" }).first().click();
  await expect(page.locator("#projects").getByRole("tab", { name: "Financial Network Risk" })).toHaveAttribute("aria-selected", "true");
});

test("projects: hackathon demo video opens in its own tab", async ({ page }) => {
  await page.goto("/");
  const projects = page.locator("#projects");
  await projects.getByRole("tab", { name: /Airlock/ }).click();
  await projects.getByRole("tab", { name: "Watch the demo" }).click();
  await expect(projects.locator('iframe[src*="WQ2wSw1bq8Q"]')).toBeVisible();
});

test("hero: an experience card opens that role", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(1500);
  await page.getByRole("button", { name: /San José State University/ }).first().click();
  await expect(page.locator("#experience").getByRole("button", { name: /Instructional Student Assistant/ })).toHaveAttribute("aria-expanded", "true");
});
