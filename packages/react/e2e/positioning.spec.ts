import { expect, test } from "@playwright/test";

for (const popup of ["portal", "inline"]) {
  test(`${popup}: composer anchor stays aligned above the editor through resize and selection`, async ({
    page,
  }) => {
    await page.goto(`/?positioning=1&popup=${popup}`);
    const editor = page.getByRole("textbox", { name: "Message" });
    const composer = page.getByTestId("composer");
    const popupElement = page.getByRole("listbox");
    await editor.fill(
      "A long prefix to put the caret away from the left edge @",
    );
    await expect(popupElement).toBeVisible();

    const assertAligned = async () => {
      await expect(async () => {
        const anchor = await composer.boundingBox();
        const box = await popupElement.boundingBox();
        if (!anchor || !box) throw new Error("Missing positioning bounds");
        expect(Math.abs(box.x - anchor.x)).toBeLessThanOrEqual(1);
        expect(Math.abs(box.width - anchor.width)).toBeLessThanOrEqual(1);
        expect(Math.abs(box.y + box.height + 4 - anchor.y)).toBeLessThanOrEqual(
          1,
        );
      }).toPass();
    };
    await assertAligned();
    // Resize the anchor alone, then the viewport: both must reposition the open popup.
    await composer.evaluate((element) => {
      element.style.maxWidth = "480px";
    });
    await assertAligned();
    await page.setViewportSize({ width: 280, height: 844 });
    await assertAligned();
    const scrollBefore = await page.evaluate(() => window.scrollY);
    await editor.press("End");
    await editor.press("ArrowDown");
    await expect(
      page.getByRole("option", { name: "@bob", exact: true }),
    ).toHaveAttribute("aria-selected", "true");
    await expect(editor).toBeFocused();
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
    await editor.press("Enter");
    await expect(editor).toHaveValue(
      "A long prefix to put the caret away from the left edge @bob ",
    );
    await expect(popupElement).toHaveCount(0);
    await expect(editor).toBeFocused();
  });
}

test("top placement flips below the composer when the viewport has no room above", async ({
  page,
}) => {
  await page.goto("/?positioning=1");
  const composer = page.getByTestId("composer");
  await composer.evaluate((element) => {
    element.style.marginTop = "0";
  });
  await page.getByRole("textbox", { name: "Message" }).fill("@");
  const listbox = page.getByRole("listbox");
  await expect(listbox).toBeVisible();
  await expect(async () => {
    const anchor = await composer.boundingBox();
    const box = await listbox.boundingBox();
    if (!anchor || !box) throw new Error("Missing positioning bounds");
    expect(Math.abs(box.y - anchor.y - anchor.height - 4)).toBeLessThanOrEqual(
      1,
    );
    expect(Math.abs(box.width - anchor.width)).toBeLessThanOrEqual(1);
  }).toPass();
});

test("turning off width matching restores the consumer width while open", async ({
  page,
}) => {
  await page.goto("/?positioning=1");
  const editor = page.getByRole("textbox", { name: "Message" });
  await editor.fill("@");
  const listbox = page.getByRole("listbox");
  await expect(listbox).toBeVisible();
  await expect.poll(async () => (await listbox.boundingBox())?.width).toBe(640);
  await page
    .getByRole("button", { name: "Toggle matching width" })
    .dispatchEvent("click");
  // Consumer minimum width returns; default theme adds 8px padding and 2px border.
  await expect.poll(async () => (await listbox.boundingBox())?.width).toBe(266);
  await expect(editor).toBeFocused();
  await page
    .getByRole("button", { name: "Toggle matching width" })
    .dispatchEvent("click");
  await expect.poll(async () => (await listbox.boundingBox())?.width).toBe(640);
});

test("replaced anchor nodes reposition the open popup and null falls back to the caret", async ({
  page,
}) => {
  await page.goto("/?positioning=1&dynamic=1");
  const editor = page.getByRole("textbox", { name: "Message" });
  await editor.fill("Lots of prefix @");
  const listbox = page.getByRole("listbox");
  await expect(listbox).toBeVisible();
  await expect.poll(async () => (await listbox.boundingBox())?.x).toBe(80);
  const replace = page.getByRole("button", { name: "Replace anchor" });
  // Dispatch only the configuration change; an outside pointerdown dismisses suggestions.
  await replace.dispatchEvent("click");
  await expect.poll(async () => (await listbox.boundingBox())?.x).toBe(120);
  await replace.dispatchEvent("click");
  await expect(page.getByTestId("dynamic-anchor")).toHaveCount(0);
  const editorBounds = await editor.boundingBox();
  if (!editorBounds) throw new Error("Missing editor bounds");
  await expect
    .poll(async () => (await listbox.boundingBox())?.x ?? 0)
    .toBeGreaterThan(editorBounds.x + 40);
  await expect(editor).toBeFocused();
  await editor.press("Enter");
  await expect(editor).toHaveValue("Lots of prefix @alice ");
});

test("enabling width matching after opening follows subsequent anchor resizes", async ({
  page,
}) => {
  await page.goto("/?positioning=1&width=off");
  await page.getByRole("textbox", { name: "Message" }).fill("@");
  const listbox = page.getByRole("listbox");
  await expect(listbox).toBeVisible();
  await expect.poll(async () => (await listbox.boundingBox())?.width).toBe(266);
  await page
    .getByRole("button", { name: "Toggle matching width" })
    .dispatchEvent("click");
  await expect.poll(async () => (await listbox.boundingBox())?.width).toBe(640);
  await page.getByTestId("composer").evaluate((element) => {
    element.style.maxWidth = "480px";
  });
  await expect.poll(async () => (await listbox.boundingBox())?.width).toBe(480);
});
