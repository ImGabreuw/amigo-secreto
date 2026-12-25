import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("organizer creates and exports a draw, and participants reveal individual results", async ({
  page,
  browser,
}) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.getByLabel("Senha", { exact: true }).fill("incorrect");
  await page.getByRole("button", { name: "Mostrar senha" }).click();
  await expect(page.getByLabel("Senha", { exact: true })).toHaveAttribute(
    "type",
    "text",
  );
  await page.getByRole("button", { name: "Ocultar senha" }).click();
  await expect(page.getByLabel("Senha", { exact: true })).toHaveAttribute(
    "type",
    "password",
  );
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByText("Senha incorreta.")).toBeVisible();
  await page
    .getByLabel("Senha", { exact: true })
    .fill("test-only-not-a-real-password");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/admin$/);

  const names = ["álice", "bOb", "ChArLie"];
  const displayedNames = ["ÁLICE", "BOB", "CHARLIE"];
  const nameInput = page.getByLabel("Nomes dos participantes");
  const submit = page.getByRole("button", { name: "Realizar sorteio" });
  const ruleInput = page.getByLabel("Regra do presente", { exact: true });
  await ruleInput.fill("  Presente de até R$ 100  ");

  for (const invalidNames of [
    "Ana\nBruno\n Ana ",
    "álice\nbOb\n ÁLICE ",
    "Ana Maria\nBruno\nAna  Maria",
    "José\nBruno\nJose\u0301",
  ]) {
    await nameInput.fill(invalidNames);
    await expect(nameInput).toHaveAttribute("aria-invalid", "true");
    await expect(
      page.getByText("Há nomes repetidos.", { exact: true }),
    ).toBeVisible();
    await expect(submit).toBeDisabled();
  }
  await nameInput.fill("Ana\nBruno\nCami\u200bla");
  await expect(
    page.getByText("Confira os nomes informados (até 60 caracteres).", {
      exact: true,
    }),
  ).toBeVisible();
  await expect(submit).toBeDisabled();

  await nameInput.fill("Ana\nBruno\n  ");
  await expect(
    page.getByText("Informe de 3 a 100 participantes.", { exact: true }),
  ).toBeVisible();
  await expect(submit).toBeDisabled();

  await nameInput.fill(`  ${names[0]}  \n${names[1]} \n\n ${names[2]}  `);
  await expect(nameInput).toHaveCSS("text-transform", "uppercase");
  await nameInput.blur();
  await expect(nameInput).toHaveValue(names.join("\n"));
  await expect(nameInput).toHaveAttribute("aria-invalid", "false");
  await expect(ruleInput).toHaveValue("Presente de até R$ 100");
  await ruleInput.fill("   ");
  await expect(ruleInput).toHaveAttribute("aria-invalid", "true");
  await expect(submit).toBeDisabled();
  await ruleInput.fill("  Presente de até R$ 100  ");
  await ruleInput.blur();
  await expect(ruleInput).toHaveValue("Presente de até R$ 100");
  await expect(submit).toBeEnabled();
  await submit.click();
  await expect(
    page.getByRole("heading", { name: "Sorteio concluído!" }),
  ).toBeVisible();

  for (const name of displayedNames) {
    await expect(page.getByText(name, { exact: true })).toBeVisible();
    await expect(
      page.getByRole("button", { name: `Copiar mensagem de ${name}` }),
    ).toBeVisible();
  }

  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  const copyButton = page.getByRole("button", {
    name: `Copiar mensagem de ${displayedNames[0]}`,
  });
  await copyButton.click();
  await expect(
    page.getByRole("button", {
      name: `Copiado. Copiar mensagem de ${displayedNames[0]}`,
    }),
  ).toHaveText("Copiado");
  const copiedMessage = await page.evaluate(() =>
    navigator.clipboard.readText(),
  );
  expect(copiedMessage).toContain(`Olá, ${displayedNames[0]}!`);

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Baixar todos os links" }).click();
  const download = await downloadPromise;
  const path = await download.path();
  const messages = await readFile(path, "utf8");
  for (const name of displayedNames) {
    expect(messages).toContain(`Olá, ${name}!`);
  }
  expect(messages).toContain("Este link é só seu. Guarde a surpresa!");
  expect(messages).toContain(copiedMessage);
  const links =
    messages.match(/http:\/\/127\.0\.0\.1:3100\/reveal#[A-Za-z0-9_.-]+/g) ?? [];
  expect(links).toHaveLength(3);
  for (const link of links) {
    const token = new URL(link).hash.slice(1);
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(token.length).toBeLessThan(128);
    expect(Buffer.from(token, "base64url")[0]).toBe(2);
  }

  const participantContext = await browser.newContext();
  const participantPage = await participantContext.newPage();
  const recipients = [];

  for (const [index, link] of links.entries()) {
    await participantPage.goto(link);
    await expect(
      participantPage.getByText(`Olá, ${displayedNames[index]}!`),
    ).toHaveCount(0);
    await participantPage
      .getByRole("button", { name: "Revelar meu amigo secreto" })
      .click();
    await expect(
      participantPage.getByText(`Olá, ${displayedNames[index]}!`),
    ).toBeVisible();
    await expect(
      participantPage.getByText("Presente de até R$ 100"),
    ).toBeVisible();
    const heading = participantPage.getByRole("heading", {
      name: /Você tirou/,
    });
    await expect(heading).toBeFocused();
    const result = await heading
      .getByText(/^(ÁLICE|BOB|CHARLIE)$/)
      .textContent();
    expect(result).not.toBe(displayedNames[index]);
    recipients.push(result);
    await participantPage
      .getByRole("button", { name: "Ocultar resultado" })
      .click();
    await expect(
      participantPage.getByRole("button", {
        name: "Revelar meu amigo secreto",
      }),
    ).toBeFocused();
  }
  expect(new Set(recipients)).toEqual(new Set(displayedNames));

  const tamperedLink = new URL(links[0]!);
  const bytes = Buffer.from(tamperedLink.hash.slice(1), "base64url");
  bytes[29] ^= 1;
  tamperedLink.hash = bytes.toString("base64url");
  await participantPage.goto(tamperedLink.toString());
  await participantPage
    .getByRole("button", { name: "Revelar meu amigo secreto" })
    .click();
  await expect(
    participantPage.getByText(/Não conseguimos abrir o sorteio/),
  ).toBeVisible();
  await expect(participantPage.getByText("Você tirou...")).toHaveCount(0);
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

test("saved draw links survive reload and logout, are isolated to the browser, and can be deleted locally", async ({
  page,
  browser,
}) => {
  async function login() {
    await page.goto("/admin");
    await page
      .getByLabel("Senha", { exact: true })
      .fill("test-only-not-a-real-password");
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL(/\/admin$/);
  }

  async function exportMessages() {
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Baixar todos os links" }).click();
    const download = await downloadPromise;
    return readFile(await download.path(), "utf8");
  }

  await login();
  await page.getByLabel("Nomes dos participantes").fill("Alice\nBob\nCharlie");
  await page
    .getByLabel("Regra do presente", { exact: true })
    .fill("First draw gift rule");
  await page.getByRole("button", { name: "Realizar sorteio" }).click();
  await expect(
    page.getByText("Salvo neste navegador", { exact: true }),
  ).toBeVisible();
  const firstExport = await exportMessages();

  // Reopen the exact links after reload.
  await page.reload();
  await page.getByRole("tab", { name: "Sorteios salvos" }).click();
  await expect(page.getByText("First draw gift rule")).toBeVisible();
  await page.getByRole("button", { name: "Ver links" }).click();
  await expect(
    page.getByRole("heading", { name: "Sorteio salvo" }),
  ).toBeVisible();
  await expect(page.getByText("ALICE", { exact: true })).toBeVisible();
  expect(await exportMessages()).toBe(firstExport);

  // Save a second draw; the first one stays intact.
  await page.getByRole("button", { name: "Novo sorteio" }).click();
  await page.getByLabel("Nomes dos participantes").fill("Diana\nEvan\nFiona");
  await page
    .getByLabel("Regra do presente", { exact: true })
    .fill("Second draw gift rule");
  await page.getByRole("button", { name: "Realizar sorteio" }).click();
  await expect(
    page.getByText("Salvo neste navegador", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Sorteios salvos" }).click();
  await expect(
    page.getByRole("button", { name: "Ver links", exact: true }),
  ).toHaveCount(2);

  // Logging out protects the admin UI without erasing the browser history.
  await page.getByRole("button", { name: "Sair" }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await expect(page.getByText("First draw gift rule")).toHaveCount(0);
  await login();
  await page.getByRole("tab", { name: "Sorteios salvos" }).click();
  await expect(page.getByText("First draw gift rule")).toBeVisible();
  await expect(page.getByText("Second draw gift rule")).toBeVisible();

  const isolated = await browser.newContext();
  const isolatedPage = await isolated.newPage();
  await isolatedPage.goto("/admin");
  await isolatedPage
    .getByLabel("Senha", { exact: true })
    .fill("test-only-not-a-real-password");
  await isolatedPage.getByRole("button", { name: "Entrar" }).click();
  await isolatedPage.getByRole("tab", { name: "Sorteios salvos" }).click();
  await expect(isolatedPage.getByText("Nenhum sorteio salvo")).toBeVisible();
  await isolated.close();

  // Remove only the first record and verify that its existing link still works.
  const first = page
    .locator('[data-slot="card"]')
    .filter({ hasText: "First draw gift rule" });
  await first.getByRole("button", { name: "Excluir", exact: true }).click();
  await page.getByRole("button", { name: "Cancelar" }).click();
  await expect(first).toBeVisible();
  await first.getByRole("button", { name: "Excluir", exact: true }).click();
  await page
    .getByRole("button", { name: "Excluir sorteio", exact: true })
    .click();
  await expect(first).toHaveCount(0);
  await page.reload();
  await page.getByRole("tab", { name: "Sorteios salvos" }).click();
  await expect(page.getByText("Second draw gift rule")).toBeVisible();
  await expect(page.getByText("First draw gift rule")).toHaveCount(0);

  const firstLink = firstExport.match(
    /http:\/\/127\.0\.0\.1:3100\/reveal#[A-Za-z0-9_.-]+/,
  )?.[0];
  expect(firstLink).toBeDefined();
  await page.goto(firstLink!);
  await page.getByRole("button", { name: "Revelar meu amigo secreto" }).click();
  await expect(
    page.getByRole("heading", { name: "Você tirou..." }),
  ).toBeVisible();
});

test("the organizer can still export links when IndexedDB is unavailable", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "indexedDB", {
      configurable: true,
      value: undefined,
    });
  });
  await page.goto("/admin");
  await page
    .getByLabel("Senha", { exact: true })
    .fill("test-only-not-a-real-password");
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.getByLabel("Nomes dos participantes").fill("Alice\nBob\nCharlie");
  await page.getByLabel("Regra do presente", { exact: true }).fill("Gift rule");
  const warning = page.waitForEvent("console", {
    predicate: (message) =>
      message.type() === "warning" &&
      message.text().includes("Failed to save draw in IndexedDB."),
  });
  await page.getByRole("button", { name: "Realizar sorteio" }).click();
  expect((await warning).text()).toContain("Failed to save draw in IndexedDB.");
  await expect(
    page.getByRole("heading", { name: "Sorteio concluído!" }),
  ).toBeVisible();
  await expect(
    page.getByText(
      "O sorteio foi concluído e os links continuam disponíveis.",
      { exact: false },
    ),
  ).toBeVisible();
  await expect(
    page.getByText("Não foi possível salvar neste navegador", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Tentar salvar novamente" }),
  ).toBeEnabled();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Baixar todos os links" }).click();
  const download = await downloadPromise;
  const messages = await readFile(await download.path(), "utf8");
  expect(messages.match(/\/reveal#/g)).toHaveLength(3);
});
