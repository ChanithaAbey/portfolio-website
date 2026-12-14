import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

test("JS disabled: home shows all content @mobile", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toContainText("Chanitha Abeygunawardena");
  // Every section header, feat details, all leadership entries and every project are in the page and visible.
  for (const t of ["About", "Achievements", "Projects", "Experience", "Education", "Skills", "Contact"]) {
    await expect(page.getByRole("heading", { name: t, exact: true })).toBeVisible();
  }
  await expect(page.locator(".feat-meta").getByText("Team CipherX", { exact: false })).toBeVisible();
  await expect(page.locator("#experience").getByRole("heading", { name: "Student Leader", exact: true })).toBeVisible();
  for (const name of ["OptiLearn", "Medusa", "OptiConvo", "YarnOS"]) {
    await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
  }
  // The About lead and the Studying column both name the degree; check each one.
  await expect(page.getByText("is a Sri Lankan software engineer and second-year", { exact: false })).toBeVisible();
  await expect(page.getByText("Started the degree at sixteen", { exact: false })).toBeVisible();
  // Book a call goes straight to cal.com without JS.
  await expect(page.getByTestId("contact-book")).toHaveAttribute("href", "https://cal.com/chanitha/30min");
  // No loader without JS.
  await expect(page.locator(".loader")).toBeHidden();
});

test("JS disabled: /cv shows all content", async ({ page }) => {
  await page.goto("/cv");
  for (const t of ["Highlights", "Experience", "Projects", "Leadership", "Education", "Skills", "Certifications and memberships"]) {
    await expect(page.getByRole("heading", { name: t, exact: true })).toBeVisible();
  }
  await expect(page.getByText("chanitha.abey22@gmail.com").first()).toBeVisible();
});
