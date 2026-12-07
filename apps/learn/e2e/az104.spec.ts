import { test, expect } from '@playwright/test';
import { az104CheckpointLessons } from '../src/certifications/az104-checkpoint';

test('AZ-104 corrige os cinco domínios e reabre o caso errado após recarga', async ({ page }) => {
  await page.goto('/#/certificacao/az104/semana/12');
  const panel = page.getByRole('region', { name: 'Avaliação AZ-104' });
  await panel.getByRole('button', { name: 'Iniciar avaliação' }).click();
  for (const [index, item] of az104CheckpointLessons.entries()) {
    const choice =
      index === 0
        ? item.question.options.find((o) => o.id !== item.question.correct)
        : item.question.options.find((o) => o.id === item.question.correct);
    await panel
      .locator('fieldset')
      .nth(index)
      .getByRole('radio', { name: choice!.text, exact: true })
      .check();
  }
  await panel.getByRole('button', { name: 'Corrigir avaliação' }).click();
  await expect(panel.getByRole('status')).toContainText('9/10 acertos');
  await page.reload();
  await expect(panel.getByRole('status')).toContainText('9/10 acertos');
  const review = page.getByRole('region', { name: 'Revisão AZ-104' });
  await expect(review.getByRole('link')).toHaveCount(1);
  await review.getByRole('link').click();
  await expect(page.locator('main h1')).toContainText('Identidade');
});
