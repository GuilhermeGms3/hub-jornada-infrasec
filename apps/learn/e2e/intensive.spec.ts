import { test, expect } from '@playwright/test';
test('subnetting gera variante e corrige /28 no desktop e mobile', async ({ page }) => {
  await page.goto('/#/certificacao/ccna/semana/2');
  await page.getByLabel('Rede', { exact: true }).fill('160');
  await page.getByLabel('Broadcast', { exact: true }).fill('175');
  await page.getByLabel('Hosts utilizáveis', { exact: true }).fill('14');
  await page.getByRole('button', { name: 'Corrigir cálculo' }).click();
  await expect(page.getByText('Cálculo correto.', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Novo endereço e prefixo' }).click();
  await expect(page.getByLabel('Rede', { exact: true })).toHaveValue('');
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.screenshot({
    path: '../../docs/quality/evidence/ccna-intensive-mobile.png',
    fullPage: true,
  });
});
test('monitoramento distingue reconhecer, recuperar e sem dados', async ({ page }) => {
  await page.goto('/#/certificacao/ccna/semana/10');
  await page.getByLabel('Água no piso').check();
  await page.getByRole('button', { name: 'Reconhecer ocorrência' }).click();
  await expect(page.getByText(/Água: detectada/)).toBeVisible();
  await page.getByLabel('Sensor enviando leituras').uncheck();
  await expect(page.getByText(/Sem dados novos:/)).toBeVisible();
  await page.screenshot({
    path: '../../docs/quality/evidence/monitor-room-desktop.png',
    fullPage: true,
  });
});
test('simulado persiste correção e revisão oferece uma variante após erro', async ({ page }) => {
  await page.goto('/#/certificacao/ccna/semana/12');
  const exam = page.getByRole('region', { name: 'Simulado CCNA' });
  await exam.getByRole('button', { name: 'Iniciar simulado' }).click();
  await expect(exam.getByText('Questão 1 de 20')).toBeVisible();
  await exam.getByRole('button', { name: 'Próxima' }).click();
  await expect(exam.getByText('Questão 2 de 20')).toBeVisible();
  page.once('dialog', (dialog) => dialog.accept());
  await exam.getByRole('button', { name: 'Encerrar e corrigir' }).click();
  await expect(exam.getByText(/0\/20 acertos/)).toBeVisible();
  await page.reload();
  await expect(exam.getByText(/0\/20 acertos/)).toBeVisible();
  const review = page.getByRole('region', { name: 'Revisão pelos erros' });
  await expect(review.getByText(/20 pendência/)).toBeVisible();
  await review
    .getByRole('radio', { name: 'Comparar os contadores por interface e testar um cabo conhecido' })
    .check();
  await review.getByRole('button', { name: 'Corrigir revisão' }).click();
  await expect(review.getByRole('status')).toContainText('Correto');
  await review.getByRole('button', { name: 'Continuar revisão' }).click();
  await expect(review.getByText(/19 pendência/)).toBeVisible();
  await page.goto('/#/certificacao/ccna');
  await page.getByRole('link', { name: /Simulado e revisão.*19 pendências/ }).click();
  await expect(review.getByText(/19 pendência/)).toBeVisible();
});
