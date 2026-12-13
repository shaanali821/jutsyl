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
  await expect(page.locator(".month-chip")).toHaveText("Feb 2027");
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

test("Calendar distinguishes archives and current published periods", async ({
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
  await expect(calendar.getByText(/2025–26 archive/)).toBeVisible();
  await expect(calendar.getByText("1 Apr 2026")).toBeVisible();
  await calendar.getByLabel("Calendar semester").selectOption("6");
  await expect(calendar.getByText("15 Feb 2026")).toBeVisible();
  await calendar.getByLabel("Calendar semester").selectOption("8");
  await expect(calendar.getByText("Viva voce")).toBeVisible();
});

test("Saved allows selecting several subjects per month and several months per subject", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await button(page, "Saved").click();
  const month = page.getByLabel("Filter study month");
  await month.fill("2027-01");
  await button(page, "Choose subjects").click();
  await page
    .getByRole("checkbox", { name: /Engineering Mathematics I/ })
    .check();
  await page.getByRole("checkbox", { name: /Engineering Physics/ }).check();
  await expect(page.locator("article")).toHaveCount(2);
  await button(page, "Done").click();
  await month.fill("2027-02");
  await button(page, "Choose subjects").click();
  await page
    .getByRole("checkbox", { name: /Engineering Mathematics I/ })
    .check();
  await expect(page.locator("article")).toHaveCount(1);
  await expect(page.locator(".month-chip")).toHaveCount(2);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
  await page.reload();
  await button(page, "Saved").click();
  await month.fill("2027-01");
  await expect(page.locator("article")).toHaveCount(2);
  await button(page, "Remove Jan 2027 from Engineering Mathematics I").click();
  await expect(page.locator("article")).toHaveCount(1);
  await month.fill("2027-02");
  await expect(page.locator("article")).toContainText(
    "Engineering Mathematics I",
  );
});

test("Session 2024 and the scheduled month in 2025 remain separate", async ({
  page,
}) => {
  await button(page, "PYQs").click();
  await page.getByLabel("Exam year").selectOption("2024");
  await page.getByLabel("Exam month").selectOption("March");
  await page
    .locator("article .subject")
    .filter({ hasText: "Engineering Mathematics I" })
    .click();
  await expect(page.locator(".exam-date").first()).toContainText(
    "Scheduled 26 March 2025",
  );
  await expect(
    page.getByRole("link", { name: "2024 session timetable", exact: true }),
  ).toHaveAttribute("href", /Revised-Examination-Program/);
  await page.getByLabel("Exam month").selectOption("April");
  await expect(
    page
      .locator("article .subject")
      .filter({ hasText: "Engineering Mathematics I" }),
  ).toHaveCount(0);
  await expect(
    page.locator("article .subject").filter({ hasText: "Engineering Physics" }),
  ).toHaveCount(1);
});
test("Open reading search finds supplementary texts", async ({ page }) => {
  await button(page, "Books").click();
  await page.getByRole("searchbox").fill("Beej");
  const programming = page
    .locator("article")
    .filter({ hasText: "Programming for Problem Solving" });
  await programming.locator(".subject").click();
  await expect(programming.getByRole("link", { name: /Beej.*web edition/ })).toHaveAttribute(
    "href",
    "https://beej.us/guide/bgc/html/split/",
  );
});

test.describe("Phone PDF reader", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
  });
  test("draws at screen resolution, fits after rotation and zooms without clipping the left edge", async ({
    page,
  }) => {
    await page
      .getByRole("button", { name: /Engineering Mathematics I BSM01/ })
      .click();
    const dialog = page.getByRole("dialog");
    const canvas = dialog.locator("canvas");
    const width = () => canvas.evaluate((c) => c.clientWidth);
    const density = () =>
      canvas.evaluate((c) => (c as HTMLCanvasElement).width / c.clientWidth);
    await expect.poll(density).toBeGreaterThan(2.95);
    const original = await width();
    expect(original).toBeLessThanOrEqual(390);
    await dialog.getByRole("button", { name: "Zoom in" }).click();
    await expect.poll(width).toBeGreaterThan(original * 1.2);
    await expect.poll(density).toBeGreaterThan(2.95);
    expect(
      await canvas.evaluate((c) => c.getBoundingClientRect().left),
    ).toBeGreaterThanOrEqual(0);
    await dialog
      .getByRole("button", { name: "Reset to fit page width" })
      .click();
    await expect.poll(width).toBe(original);
    await page.setViewportSize({ width: 844, height: 390 });
    await expect.poll(width).toBeGreaterThan(original + 200);
    await dialog.getByRole("button", { name: "Text view" }).click();
    await expect(dialog.getByRole("article")).toContainText(
      "Analyze the dynamics",
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(844);
  });

  test("opens a textbook and a device PDF in the same reader", async ({
    page,
  }) => {
    await button(page, "Books").click();
    await page
      .locator("article .subject")
      .filter({ hasText: "Programming for Problem Solving" })
      .click();
    await page.getByRole("button", { name: /Beej.*Read original PDF/ }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByText("Page 1 of 332")).toBeVisible();
    await expect
      .poll(() =>
        dialog
          .locator("canvas")
          .evaluate((c) => (c as HTMLCanvasElement).width / c.clientWidth),
      )
      .toBeGreaterThan(2.95);
    await dialog.getByRole("button", { name: "Close", exact: true }).click();
    await page
      .getByLabel("Choose a PDF from this device")
      .setInputFiles("public/resources/syllabus/whole-syllabus.pdf");
    await expect(dialog.getByText("Page 1 of 74")).toBeVisible();
    await expect(dialog).toHaveAccessibleName(/whole-syllabus.pdf/);
  });
});

test("Reading and downloading a paper are separate actions on mobile", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const downloads: string[] = [];
  page.on("download", (d) => downloads.push(d.suggestedFilename()));
  const bytes = await (
    await page.request.get("/resources/syllabus/whole-syllabus.pdf")
  ).body();
  await page.route("**/pdf?source=**", (route) => {
    const wantFile =
      new URL(route.request().url()).searchParams.get("download") === "1";
    return route.fulfill({
      contentType: "application/pdf",
      body: bytes,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Content-Disposition": wantFile
          ? 'attachment; filename="exam.pdf"'
          : "inline",
      },
    });
  });
  await button(page, "PYQs").click();
  await page.getByLabel("Exam year").selectOption("2025");
  const row = page
    .locator("article")
    .filter({ hasText: "Engineering Mathematics I" })
    .first();
  await row.locator(".subject").click();
  const start = page.url();
  await row
    .getByRole("link", { name: /Read PDF/ })
    .first()
    .click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Page 1 of 74")).toBeVisible();
  expect(downloads).toHaveLength(0);
  expect(context.pages()).toHaveLength(1);
  expect(page.url()).toBe(start);
  const pending = page.waitForEvent("download");
  await dialog.getByRole("link", { name: /^Download .* PDF$/ }).click();
  expect((await pending).suggestedFilename()).toMatch(/\.pdf$/i);
  await expect(dialog).toBeVisible();
});
test("External syllabus opens at its catalogue page", async ({ page }) => {
  const bytes = await (
    await page.request.get("/resources/syllabus/whole-syllabus.pdf")
  ).body();
  await page.route("**/pdf?source=**", (route) =>
    route.fulfill({
      contentType: "application/pdf",
      body: bytes,
      headers: { "Access-Control-Allow-Origin": "*" },
    }),
  );
  await page.getByLabel("Semester", { exact: true }).selectOption("3rd Sem");
  const course = courses.find(
    (c) => c.branches.includes("CSE") && c.semester === 3 && c.page > 1,
  )!;
  await page
    .locator("article .subject")
    .filter({ hasText: course.title })
    .first()
    .click();
  await expect(
    page.getByRole("dialog").getByText("Page " + course.page + " of 74"),
  ).toBeVisible();
});
