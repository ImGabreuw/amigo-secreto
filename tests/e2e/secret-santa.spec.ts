import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("organizer creates and exports a draw, and participants reveal individual results", async ({
  page,
  browser,
}) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.getByLabel("Senha").fill("incorrect");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByText("Senha incorreta.")).toBeVisible();
  await page.getByLabel("Senha").fill("test-only-not-a-real-password");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/admin$/);

  const names = ["Alice", "Bob", "Charlie"];
  await page.getByLabel("Nomes dos participantes").fill(names.join("\n"));
  await page
    .getByLabel("Regra", { exact: true })
    .fill("Presente de até R$ 100");
  await page.getByRole("button", { name: "Realizar sorteio" }).click();
  await expect(
    page.getByRole("heading", { name: "Sorteio concluído!" }),
  ).toBeVisible();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Baixar todos os links" }).click();
  const download = await downloadPromise;
  const path = await download.path();
  const messages = await readFile(path, "utf8");
  const links =
    messages.match(/http:\/\/127\.0\.0\.1:3100\/reveal#[A-Za-z0-9_.-]+/g) ?? [];
  expect(links).toHaveLength(3);

  const participantContext = await browser.newContext();
  const participantPage = await participantContext.newPage();
  const recipients = [];

  for (const [index, link] of links.entries()) {
    await participantPage.goto(link);
    await expect(
      participantPage.getByText(`Olá, ${names[index]}!`),
    ).toHaveCount(0);
    await participantPage
      .getByRole("button", { name: "Revelar meu amigo secreto" })
      .click();
    await expect(
      participantPage.getByText(`Olá, ${names[index]}!`),
    ).toBeVisible();
    await expect(
      participantPage.getByText("Presente de até R$ 100"),
    ).toBeVisible();
    const result = await participantPage
      .getByRole("heading", { name: "Você tirou..." })
      .locator("..")
      .getByText(/^(Alice|Bob|Charlie)$/)
      .textContent();
    expect(result).not.toBe(names[index]);
    recipients.push(result);
    await participantPage
      .getByRole("button", { name: "Ocultar resultado" })
      .click();
    await expect(
      participantPage.getByRole("button", {
        name: "Revelar meu amigo secreto",
      }),
    ).toBeVisible();
  }
  expect(new Set(recipients)).toEqual(new Set(names));
  await participantContext.close();

  await page.getByRole("button", { name: "Sair" }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test("an invalid link fails without revealing any data", async ({ page }) => {
  await page.goto("/reveal#invalid");
  await page.getByRole("button", { name: "Revelar meu amigo secreto" }).click();
  await expect(page.getByText(/Link inválido/)).toBeVisible();
  await expect(page.getByText("Você tirou...")).toHaveCount(0);
});
