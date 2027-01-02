import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('oferece os decks do acervo por semana e exporta cartões para o Anki', async ({ page }) => {
  await page.goto('/#/certificacao/ccna/semana/1');
  const review = page.getByRole('region', { name: 'Revisão com Anki' });
  await review.getByText(/Pacotes do acervo para esta semana/).click();
  await expect(review.getByText('Day 01 Flashcards - Network Devices.apkg')).toBeVisible();
  await expect(review.getByText('Day 13 Flashcards - Subnetting.apkg')).toHaveCount(0);

  const downloadEvent = page.waitForEvent('download');
  await review.getByRole('button', { name: /Baixar 8 cartões/ }).click();
  const file = await downloadEvent;
  expect(file.suggestedFilename()).toBe('infrasec-ccna-semana-1.tsv');
  const [separator, html, columns, tags, ...cards] = (await readFile(await file.path(), 'utf8'))
    .trimEnd()
    .split('\n');
  expect([separator, html, columns, tags]).toEqual([
    '#separator:Tab',
    '#html:false',
    '#columns:Frente\tVerso',
    '#tags:InfraSec::CCNA::Semana1',
  ]);
  expect(cards).toHaveLength(8);
  expect(cards.every((line) => line.split('\t').length === 2)).toBe(true);

  await page.goto('/#/certificacao/ccna/semana/2');
  await review.getByText(/Pacotes do acervo para esta semana/).click();
  await expect(review.getByText('Day 13 Flashcards - Subnetting.apkg')).toBeVisible();
  await page.goto('/#/certificacao/az104/semana/1');
  await expect(review).toHaveCount(0);
});
