import { test, expect } from '@playwright/test';
import { buildLabsForWeek } from '../src/certifications/build-labs';

for (const [cert, week] of [
  ['ccna', 4],
  ['az104', 8],
] as const) {
  test(`${cert} monta do zero, refaz com outros dados no desafio e salva conclusão`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/#/certificacao/${cert}/semana/${week}`);
    const definition = buildLabsForWeek(cert, week)[0];
    const lab = page.getByRole('region', { name: definition.title, exact: true });
    const submit = lab.getByRole('button', { name: 'Testar e corrigir configuração' });
    await expect(lab.getByText(/Ver exemplo/).first()).toBeVisible();
    await expect(lab.getByRole('textbox').first()).toHaveValue('');
    await submit.click();
    await expect(lab.getByRole('status')).toContainText('Revise a configuração');
    for (const mode of ['guided', 'challenge'] as const) {
      const scenario = definition.scenario(mode);
      if (mode === 'challenge') {
        await lab.getByLabel('Modo da bancada').selectOption(mode);
        await expect(lab.getByText(/Ver exemplo/)).toHaveCount(0);
        await expect(lab.getByRole('textbox').first()).toHaveValue('');
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        );
      }
      for (const { label, expected } of scenario.steps.flatMap((step) => step.fields))
        await lab.getByRole('textbox', { name: label, exact: true }).fill(expected[0]);
      await submit.click();
      await expect(lab.getByRole('status')).toContainText('Bancada concluída');
      await lab.getByRole('textbox').first().fill('configuração inválida');
      await expect(lab.getByRole('status')).toHaveCount(0);
    }
    await page.reload();
    await expect(lab.getByText(/Passo a passo concluído.*Desafio concluído/)).toBeVisible();
  });
}
