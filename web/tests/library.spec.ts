import { test, expect, type Page } from "@playwright/test";
import { courses, branches, semesters, papers, syllabi } from "../src/catalog";
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
test.beforeEach(async ({ page }) => {
  await page.goto("/");
});
test("Syllabus opens directly on the designated PDF page", async ({ page }) => {
  await page
    .locator("article .subject")
    .filter({ hasText: "Engineering Mathematics I" })
    .click();
  const dlg = page.getByRole("dialog");
  await expect(dlg.getByText("Page 4 of 74")).toBeVisible();
  await expect(dlg.locator("canvas")).toBeVisible();
  await expect(dlg.getByText("PYQs")).toHaveCount(0);
  await dlg.getByText("Next").click();
  await expect(dlg.getByText("Page 5 of 74")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dlg).toHaveCount(0);
});
test("All five branches and eight semesters, no leakage", async ({ page }) => {
  for (const b of branches) {
    await page.getByLabel("Branch", { exact: true }).selectOption(b);
    for (const [i, s] of semesters.entries()) {
      await page
        .getByLabel("Semester", { exact: true })
        .selectOption(s + " Sem");
      const rows = courses.filter(
        (c) => c.branches.includes(b) && c.semester === i + 1,
      );
      await expect(page.locator("article")).toHaveCount(rows.length);
      expect(rows.length).toBeGreaterThan(0);
      if (b === "EE" && i === 7)
        await expect(
          page.getByText(/current NEP list is unverified/),
        ).toBeVisible();
      for (const c of rows) expect(syllabi[c.source]).toBeTruthy();
    }
  }
});
test("JUT years link directly to PDFs, CEC is separate", async ({ page }) => {
  await button(page, "PYQs").click();
  await page.getByLabel("Exam year").selectOption("2025");
  await page
    .locator("article .subject")
    .filter({ hasText: "Engineering Mathematics I" })
    .click();
  await expect(page.locator("article a").first()).toHaveAttribute(
    "href",
    /bsm-01-2025.pdf/,
  );
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await button(page, "CEC Midsems").click();
  await expect(
    page.getByText("No CEC Midsems papers have been added yet."),
  ).toBeVisible();
  await expect(page.locator("article")).toHaveCount(0);
  await button(page, "JUT").click();
  await page.getByLabel("Semester", { exact: true }).selectOption("2nd Sem");
  await page.getByLabel("Exam month").selectOption("May");
  await expect(page.locator("article").first()).toContainText("2019");
});
test("book title and author search, bookmarks and monthly plan persist", async ({
  page,
}) => {
  await button(page, "Books").click();
  await page.getByRole("searchbox").fill("Kreyszig");
  const row = page
    .locator("article")
    .filter({ hasText: "Engineering Mathematics I" })
    .first();
  await row.locator(".subject").click();
  await expect(row.getByText(/Kreyszig/).first()).toBeVisible();
  await row.locator(".mark").click();
  await button(page, "Saved").click();
  await page.locator(".schedule input").fill("2027-02");
  await page.reload();
  await button(page, "Saved").click();
  await expect(page.locator(".schedule input")).toHaveValue("2027-02");
  await page.getByLabel("Filter study month").fill("2027-03");
  await expect(page.locator("article")).toHaveCount(0);
});
test("Mobile fits and filters courses without resetting semester", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.getByLabel("Semester", { exact: true }).selectOption("2nd Sem");
  for (const [b, title] of [
    ["CE", "Basic Civil Engineering"],
    ["ME", "Basic Mechanical Engineering"],
  ]) {
    await page.getByLabel("Branch", { exact: true }).selectOption(b);
    await expect(
      page.locator("article .subject").filter({ hasText: title }),
    ).toBeVisible();
  }
  for (const t of ["Syllabus", "Books", "PYQs"]) {
    await button(page, t).click();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(360);
  }
});
test("source integrity and nonempty references", () => {
  expect(new Set(papers.JUT.map((p) => p.url)).size).toBe(papers.JUT.length);
  for (const p of [...papers.JUT, ...papers["CEC Midsems"]]) {
    expect(p.url).toMatch(/^https:\/\//);
    expect(p.month).toBeGreaterThanOrEqual(0);
    expect(p.month).toBeLessThanOrEqual(12);
    expect(p.branches.every((b) => branches.includes(b))).toBeTruthy();
  }
  for (const c of courses) {
    expect(c.title.trim().length).toBeGreaterThan(0);
    expect(c.books.every((b) => b.length > 0)).toBeTruthy();
    expect(c.page).toBeGreaterThanOrEqual(0);
  }
});

test("Calendar uses published periods and distinguishes missing terms", async ({
  page,
}) => {
  await button(page, "Notices").click();
  const calendar = page.getByRole("region", {
    name: "B.Tech academic calendar",
  });
  await expect(calendar.getByText("16 Sep 2026")).toBeVisible();
  await calendar.getByLabel("Calendar semester").selectOption("7");
  await expect(calendar.getByText("25 Aug 2026")).toBeVisible();
  await calendar.getByLabel("Calendar semester").selectOption("2");
  await expect(calendar.getByText(/awaiting confirmation/)).toBeVisible();
});
