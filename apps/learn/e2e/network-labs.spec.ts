import { expect, test } from '@playwright/test';
import { labsForWeek } from '../src/certifications/network-labs';

for (const week of [2, 3, 4, 5, 6, 7, 8])
  for (const setup of labsForWeek(week)) {
    test(`CCNA semana ${week}: ${setup.title} exige evidência e reteste e retoma o progresso`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`/#/certificacao/ccna/semana/${week}`);
      const lab = page.getByRole('region', { name: setup.title });
      for (const [index, scenario] of setup.cases.entries()) {
        await lab.getByLabel('Cenário').selectOption(String(index));
        const cause = lab.getByLabel('Causa provável');
        const confirm = lab.getByRole('button', { name: 'Confirmar diagnóstico' });
        await cause.selectOption(scenario.diagnosis);
        await expect(confirm).toBeDisabled();
        for (const id of scenario.evidence) {
          await lab
            .getByRole('button', {
              name: setup.probes.find((probe) => probe.id === id)!.label,
              exact: true,
            })
            .click();
        }
        await confirm.click();
        const action = lab.getByLabel('Ajuste de configuração');
        const apply = lab.getByRole('button', { name: 'Aplicar alteração' });
        const verify = lab.getByRole('button', { name: 'Verificar recuperação' });
        const checkRecovery = async () => {
          for (const id of scenario.verify)
            await lab
              .getByRole('button', {
                name: setup.probes.find((probe) => probe.id === id)!.label,
                exact: true,
              })
              .click();
          await verify.click();
        };
        await action.selectOption(
          setup.controls.find((control) => control.id !== scenario.diagnosis)!.id,
        );
        await apply.click();
        await expect(verify).toBeDisabled();
        await checkRecovery();
        await expect(lab.getByText(/Recuperação ainda não demonstrada/)).toBeVisible();
        await apply.click();
        await action.selectOption(scenario.diagnosis);
        await apply.click();
        await expect(verify).toBeDisabled();
        await checkRecovery();
        await expect(lab.getByText(/Caso resolvido/)).toBeVisible();
      }
      await page.reload();
      await expect(
        page
          .getByRole('region', { name: `Progresso · ${setup.title}` })
          .getByText(`${setup.cases.length}/${setup.cases.length} cenários já resolvidos.`, {
            exact: true,
          }),
      ).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    });
  }
