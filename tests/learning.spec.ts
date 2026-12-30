import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { globSync } from "node:fs";

test("a learner finishing the original roadmap can continue and back up new lessons", async ({ page }) => {
  const publishedLessonCount = globSync("content/day-*/*.md").length;
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const completed = Array.from({ length: 20 }, (_, day) =>
    Array.from({ length: 5 }, (_, lesson) =>
      `${String(day + 1).padStart(2, "0")}-${lesson + 1}`,
    ),
  ).flat();
  await page.goto("./#/settings");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByLabel("Nhập tệp tiến độ").setInputFiles({
    name: "original-roadmap.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({
      version: 1, completed, answers: { "01-1": 0 },
      notes: { "01-1": "Ghi chú từ lộ trình cũ" },
    })),
  });
  await expect(page.getByRole("status")).toContainText("Đã nhập tiến độ");
  await page.goto("./");
  await page.getByRole("link", { name: "Tiếp tục học", exact: true }).click();
  await expect(page).toHaveURL(/lesson\/21-1$/);
  await expect(page.getByRole("heading", { name: "Tự kiểm tra" })).toBeVisible();
  await page.getByRole("radio").nth(1).check();
  await page.getByRole("button", { name: "Kiểm tra đáp án" }).click();
  await expect(page.getByTestId("quiz-feedback")).toBeVisible();
  await page.getByLabel("Ghi chú của bạn").fill("Phân biệt template và tài nguyên thật.");
  await page.getByRole("button", { name: "Đánh dấu hoàn thành", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Đã hoàn thành", exact: true })).toBeVisible();
  await page.goto("./#/settings");
  await expect(page.getByText(`101/${publishedLessonCount} bài đã hoàn thành.`)).toBeVisible();
  const downloadEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: "Xuất tiến độ" }).click();
  const download = await downloadEvent;
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Xóa toàn bộ tiến độ" }).click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByLabel("Nhập tệp tiến độ").setInputFiles((await download.path())!);
  await expect(page.getByRole("status")).toContainText("Đã nhập tiến độ");
  await page.goto("./#/lesson/21-1");
  await expect(page.getByLabel("Ghi chú của bạn")).toHaveValue("Phân biệt template và tài nguyên thật.");
  await expect(page.getByRole("button", { name: "Đã hoàn thành", exact: true })).toBeVisible();
  await page.goto("./#/lesson/01-1");
  await expect(page.getByLabel("Ghi chú của bạn")).toHaveValue("Ghi chú từ lộ trình cũ");
  await page.goto("./#/roadmap");
  await page.getByRole("searchbox").fill("CloudFormation");
  await expect(page.locator(".roadmap-day")).toHaveCount(1);
  await page.getByRole("button", { name: "Mở rộng", exact: true }).click();
  await expect(page.getByRole("link", { name: /Template và stack/ })).toBeVisible();
  await page.goto("./#/labs");
  await expect(page.getByRole("link", { name: /Infrastructure as Code/ })).toBeVisible();
  expect(errors).toEqual([]);
});

test("learn, answer, complete and reload without losing progress or notes", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("./");
  await page.getByRole("link", { name: "Bắt đầu ngày đầu tiên" }).click();
  await expect(
    page.getByRole("heading", { name: "Tự kiểm tra" }),
  ).toBeVisible();
  await page.getByRole("radio").first().check();
  await page.getByRole("button", { name: "Kiểm tra đáp án" }).click();
  await expect(page.getByTestId("quiz-feedback")).toBeVisible();
  await page
    .getByLabel("Ghi chú của bạn")
    .fill("Mình đã hiểu request đi qua các lớp.");
  await page
    .getByRole("button", { name: "Đánh dấu hoàn thành", exact: true })
    .click();
  await page.reload();
  await expect(page.getByLabel("Ghi chú của bạn")).toHaveValue(
    "Mình đã hiểu request đi qua các lớp.",
  );
  await expect(
    page.getByRole("button", { name: "Đã hoàn thành", exact: true }),
  ).toBeVisible();
  await expect(page.getByTestId("quiz-feedback")).toBeVisible();
  expect(errors).toEqual([]);
});

test("search handles accents, empty results and clearing filters", async ({
  page,
}) => {
  await page.goto("./#/roadmap");
  await page.getByRole("searchbox").fill("zz-no-such-aws-service");
  await expect(page.getByText("Chưa tìm thấy bài phù hợp")).toBeVisible();
  await page.getByRole("button", { name: "Xóa bộ lọc" }).click();
  await page.getByRole("searchbox").fill("canh bao");
  await expect(page.locator(".roadmap-day")).toHaveCount(1);
});

test("rejects corrupted import and supports export/import round trip", async ({
  page,
}) => {
  await page.goto("./#/lesson/01-1");
  await page
    .getByRole("button", { name: "Đánh dấu hoàn thành", exact: true })
    .click();
  await page.goto("./#/settings");
  await page.getByLabel("Nhập tệp tiến độ").setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"version":77}'),
  });
  await expect(page.getByRole("alert")).toContainText("không hợp lệ");
  const downloadEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: "Xuất tiến độ" }).click();
  const download = await downloadEvent;
  const file = await download.path();
  expect(file).toBeTruthy();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Xóa toàn bộ tiến độ" }).click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByLabel("Nhập tệp tiến độ").setInputFiles(file!);
  await page.goto("./#/lesson/01-1");
  await expect(
    page.getByRole("button", { name: "Đã hoàn thành", exact: true }),
  ).toBeVisible();
});

test("corrupt saved data is recoverable and unknown routes do not show a blank screen", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("aws-daily-lab:progress:v1", "{bad"),
  );
  await page.goto("./#/lesson/99-9");
  await expect(
    page.getByRole("heading", { name: "Không tìm thấy trang này" }),
  ).toBeVisible();
  await expect(page.getByRole("alert")).toContainText("dữ liệu");
});

test("unavailable storage keeps learning usable and offers a backup", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Blocked", "SecurityError");
      },
    }),
  );
  await page.goto("./#/lesson/01-1");
  await page
    .getByRole("button", { name: "Đánh dấu hoàn thành", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Đã hoàn thành", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("alert")).toContainText("xuất bản sao");
});

test("an invalid start date never overwrites otherwise valid learning progress", async ({
  page,
}) => {
  await page.goto("./#/lesson/01-1");
  await page
    .getByRole("button", { name: "Đánh dấu hoàn thành", exact: true })
    .click();
  await page.goto("./#/settings");
  await page.getByLabel("Ngày bắt đầu", { exact: true }).fill("10000-01-01");
  await expect(page.getByRole("alert")).toContainText("Ngày");
  await page.reload();
  await page.goto("./#/lesson/01-1");
  await expect(
    page.getByRole("button", { name: "Đã hoàn thành", exact: true }),
  ).toBeVisible();
});

for (const width of [375, 768, 1440]) {
  test(`layout is contained at ${width}px with reduced motion`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.goto("./#/lesson/06-4");
    await expect(
      page.getByRole("heading", { name: "Tự kiểm tra" }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.goto("./#/lesson/21-3");
    await expect(page.getByRole("heading", { name: "Tự kiểm tra" })).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
}

for (const [name, route] of [
  ["home", ""],
  ["lesson", "#/lesson/01-1"],
  ["roadmap", "#/roadmap"],
  ["settings", "#/settings"],
]) {
  test(`${name} has no accessibility violations`, async ({ page }) => {
    await page.goto("./" + route);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    if (route === "") {
      // Sample contrast after the entrance fade, rather than at a transient opacity.
      await expect(page.locator(".hero-details")).toHaveCSS("opacity", "1");
    }
    const scan = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(scan.violations).toEqual([]);
  });
}

test("mobile navigation exposes every learning destination without a drawer", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("./");
  const navigation = page.getByRole("navigation", { name: "Điều hướng chính" });
  for (const destination of [
    "Hôm nay",
    "Lộ trình",
    "Thực chiến",
    "Tiến độ",
    "Nguồn",
  ]) {
    await expect(
      navigation.getByRole("link", { name: destination, exact: true }),
    ).toBeVisible();
  }
  await navigation.getByRole("link", { name: "Tiến độ", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Tiến độ thuộc về bạn." }),
  ).toBeVisible();
  await navigation.getByRole("link", { name: "Hôm nay", exact: true }).click();
  await page.getByRole("link", { name: "Bắt đầu ngày đầu tiên" }).click();
  await expect(
    page.getByRole("heading", { name: "Tự kiểm tra" }),
  ).toBeVisible();
});

test("wide lesson code can be scrolled with the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("./#/lesson/06-4");
  await expect(
    page.getByRole("heading", { name: "Tự kiểm tra" }),
  ).toBeVisible();
  const blocks = page.locator(".code-block pre");
  const widths = await blocks.evaluateAll((elements) =>
    elements.map((element) => element.scrollWidth > element.clientWidth),
  );
  const firstWideBlock = widths.indexOf(true);
  expect(firstWideBlock).toBeGreaterThanOrEqual(0);
  const code = blocks.nth(firstWideBlock);
  await expect(code).toHaveAccessibleName("Đoạn mã");
  await code.focus();
  await expect(code).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect
    .poll(() => code.evaluate((element) => element.scrollLeft))
    .toBeGreaterThan(0);
});

test("lesson contents stay available while reading a long article on desktop", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#/lesson/06-4");
  await expect(
    page.getByRole("heading", { name: "Tự kiểm tra" }),
  ).toBeVisible();
  await page
    .getByRole("heading", { name: "Dọn dẹp", exact: true })
    .scrollIntoViewIfNeeded();
  const contents = page.getByRole("navigation", { name: "Mục lục bài học" });
  await expect(
    contents.getByRole("button", { name: "Mục tiêu", exact: true }),
  ).toBeInViewport();
  await contents.getByRole("button", { name: "Mục tiêu", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Mục tiêu", exact: true }),
  ).toBeInViewport();
});
