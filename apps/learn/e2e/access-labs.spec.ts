import { test, expect } from '@playwright/test';
import { aaaCases, wirelessCases } from '../src/certifications/access-lab-model';

for (const [week, name, cases] of [
  [8, 'Bancada AAA', aaaCases],
  [9, 'Bancada wireless', wirelessCases],
] as const) {
  test(`semana ${week} valida diagnóstico, alteração e reteste em todos os casos`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/#/certificacao/ccna/semana/${week}`);
    const lab = page.getByRole('region', { name });
    for (const [index, scenario] of cases.entries()) {
      await lab.getByLabel('Cenário').selectOption(String(index));
      const cause = lab.getByLabel('Causa provável');
      await cause.selectOption(scenario.diagnosis);
      const confirm = lab.getByRole('button', { name: 'Confirmar diagnóstico' });
      await expect(confirm).toBeDisabled();
      const probes = lab.getByRole('button', {
        name: /Consultar|Inspecionar|Testar|Renovar|Resolver|Medir/,
        exact: false,
      });
      for (const probe of await probes.all()) await probe.click();
      const distractor =
        scenario.diagnosis === Object.keys(scenario.initial)[0]
          ? Object.keys(scenario.initial)[1]
          : Object.keys(scenario.initial)[0];
      await cause.selectOption(distractor);
      await confirm.click();
      await expect(lab.getByText(/A hipótese não explica/)).toBeVisible();
      await cause.selectOption(scenario.diagnosis);
      await confirm.click();
      const adjustment = lab.getByLabel('Ajuste de configuração');
      await adjustment.selectOption(distractor);
      const apply = lab.getByRole('button', { name: 'Aplicar alteração' });
      await apply.click();
      const verify = lab.getByRole('button', { name: 'Verificar recuperação' });
      await expect(verify).toBeDisabled();
      for (const probe of await probes.all()) await probe.click();
      await verify.click();
      await expect(lab.getByText(/Recuperação ainda não demonstrada/)).toBeVisible();
      await apply.click();
      await adjustment.selectOption(scenario.diagnosis);
      await apply.click();
      await expect(verify).toBeDisabled();
      for (const probe of await probes.all()) await probe.click();
      await verify.click();
      await expect(lab.getByText(/Caso resolvido/)).toBeVisible();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await lab.getByRole('button', { name: 'Reiniciar caso' }).click();
    await expect(lab.getByRole('button', { name: 'Confirmar diagnóstico' })).toBeDisabled();
  });
}
