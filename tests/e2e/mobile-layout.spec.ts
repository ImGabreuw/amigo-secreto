import { readFile } from "node:fs/promises";

import { expect, test, type Page } from "@playwright/test";

test.use({
  viewport: { width: 320, height: 568 },
  hasTouch: true,
  isMobile: true,
  colorScheme: "light",
  reducedMotion: "reduce",
});

async function expectNoHorizontalScroll(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      ),
    )
    .toBeLessThanOrEqual(1);
}

async function expectTouchTargets(page: Page) {
  const targets = await page
    .locator(
      "main button:not([disabled]), main a, header button, header a, [role=tab]",
    )
    .filter({ visible: true })
    .evaluateAll((elements) =>
      elements.map((element) => {
        const { width, height } = element.getBoundingClientRect();
        return {
          label: element.getAttribute("aria-label") ?? element.textContent,
          width,
          height,
        };
      }),
    );

  expect(targets.length).toBeGreaterThan(0);
  for (const target of targets) {
    expect(target.width, target.label ?? undefined).toBeGreaterThanOrEqual(44);
    expect(target.height, target.label ?? undefined).toBeGreaterThanOrEqual(44);
  }
}

async function expectReadableTheme(page: Page) {
  const contrastRatios = await page.evaluate(() => {
    const sample = document.createElement("span");
    document.body.append(sample);
    function luminance(name: string) {
      sample.style.color = `var(--${name})`;
      const channels = getComputedStyle(sample).color.match(/[\d.]+/g)!;
      const rgb = channels.slice(0, 3).map((channel) => {
        const value = Number(channel) / 255;
        return value <= 0.04045
          ? value / 12.92
          : ((value + 0.055) / 1.055) ** 2.4;
      });
      return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
    }
    const ratios = [
      ["foreground", "background"],
      ["card-foreground", "card"],
      ["primary-foreground", "primary"],
      ["muted-foreground", "card"],
      ["muted-foreground", "muted"],
      ["primary", "card"],
      ["destructive", "card"],
      ["destructive-foreground", "destructive"],
    ].map(([first, second]) => {
      const values = [luminance(first), luminance(second)].sort(
        (a, b) => a - b,
      );
      return {
        pair: `${first}/${second}`,
        ratio: (values[1] + 0.05) / (values[0] + 0.05),
      };
    });
    sample.remove();
    return ratios;
  });
  for (const { pair, ratio } of contrastRatios) {
    expect(ratio, pair).toBeGreaterThanOrEqual(4.5);
  }
}

test("public and admin screens work at 320px, with long content and both themes", async ({
  page,
  browser,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Organize seu amigo secreto" }),
  ).toBeVisible();
  await expectNoHorizontalScroll(page);
  await expectTouchTargets(page);
  await expectReadableTheme(page);
  await page.getByRole("button", { name: "Alternar tema" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expectReadableTheme(page);
  await page.getByRole("button", { name: "Alternar tema" }).click();
  await expect(page.locator("html")).toHaveClass(/light/);

  await page.getByRole("link", { name: "Acessar painel" }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await expectNoHorizontalScroll(page);
  await expectTouchTargets(page);
  await page
    .getByLabel("Senha", { exact: true })
    .fill("test-only-not-a-real-password");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expectNoHorizontalScroll(page);
  await expectTouchTargets(page);

  const longName = "A".repeat(60);
  const longRule = "P".repeat(300);
  await page
    .getByLabel("Nomes dos participantes")
    .fill([longName, "Bruno", "Camila"].join("\n"));
  await page.getByLabel("Regra do presente").fill(longRule);
  await page.getByRole("button", { name: "Realizar sorteio" }).click();
  await expect(
    page.getByRole("heading", { name: "Sorteio concluído!" }),
  ).toBeFocused();
  await expectNoHorizontalScroll(page);
  await expectTouchTargets(page);
  await expect(page.getByText(longName, { exact: true })).toBeVisible();

  // A refused clipboard permission must leave the export available.
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: () => Promise.reject(new Error("Clipboard unavailable")),
      },
    });
  });
  await page
    .getByRole("button", { name: `Copiar mensagem de ${longName}` })
    .click();
  await expect(
    page.getByText("Não foi possível copiar. Baixe os links.", { exact: true }),
  ).toBeVisible();
  await expectNoHorizontalScroll(page);

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Baixar todos os links" }).click();
  const download = await downloadPromise;
  const messages = await readFile(await download.path(), "utf8");
  const links =
    messages.match(/http:\/\/127\.0\.0\.1:3100\/reveal#[A-Za-z0-9_.-]+/g) ?? [];
  expect(links).toHaveLength(3);

  await page.getByRole("button", { name: "Sorteios salvos" }).click();
  await expect(page.getByText(longRule, { exact: true })).toBeVisible();
  await expectNoHorizontalScroll(page);
  await expectTouchTargets(page);
  await page.getByRole("button", { name: "Excluir", exact: true }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await expectNoHorizontalScroll(page);
  await page.getByRole("button", { name: "Cancelar" }).click();

  const context = await browser.newContext({
    viewport: { width: 320, height: 568 },
    isMobile: true,
    hasTouch: true,
    colorScheme: "dark",
    reducedMotion: "reduce",
  });

  try {
    const participantPage = await context.newPage();
    // With three participants, one of the last two links must reveal the long name.
    for (const link of links.slice(1)) {
      await participantPage.goto(link);
      await expectNoHorizontalScroll(participantPage);
      await expectTouchTargets(participantPage);
      await expectReadableTheme(participantPage);
      await participantPage
        .getByRole("button", { name: "Revelar meu amigo secreto" })
        .click();
      const heading = participantPage.getByRole("heading", {
        name: /Você tirou/,
      });
      await expect(heading).toBeFocused();
      await expectNoHorizontalScroll(participantPage);
      await expectTouchTargets(participantPage);
      await expect(
        participantPage.getByText(longRule, { exact: true }),
      ).toBeVisible();
      await participantPage
        .getByRole("button", { name: "Ocultar resultado" })
        .click();
      await expect(
        participantPage.getByRole("button", {
          name: "Revelar meu amigo secreto",
        }),
      ).toBeFocused();
    }
    await participantPage.setViewportSize({ width: 390, height: 844 });
    await expectNoHorizontalScroll(participantPage);
    await expectTouchTargets(participantPage);
  } finally {
    await context.close();
  }

  await page.goto("/not-a-page");
  await expect(
    page.getByRole("heading", { name: "Página não encontrada" }),
  ).toBeVisible();
  await expectNoHorizontalScroll(page);
  await expectTouchTargets(page);
});
