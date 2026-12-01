import { expect, test } from '@playwright/test';

test('KCNA executa falha e reposição do nó e restaura a correção após recarregar', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/certificacao/kcna/semana/4');
  await page.getByRole('link', { name: 'Falha de nó: detectar, retirar e repor' }).click();
  const lab = page.getByRole('region', { name: 'Bancada de falha de nó' });
  const stop = lab.getByRole('button', { name: 'Parar node-3' });
  await expect(stop).toBeDisabled();
  await lab.getByLabel('Minha previsão').selectOption('move');
  await stop.click();
  await expect(lab).toContainText('Destinos anunciados que falham: 1');
  await lab.getByRole('button', { name: /51 s · Após detecção/ }).click();
  await expect(lab).toContainText('condição observada NotReady');
  await expect(lab).toContainText('Endpoints prontos da API no modelo: 2');
  await lab.getByRole('button', { name: /356 s/ }).click();
  await expect(lab).toContainText('Revise a previsão.');
  await expect(lab).toContainText('api-4 · node-1 · Running · pronto');
  await lab.getByRole('button', { name: /1 s · Após parar/ }).click();
  await expect(lab).not.toContainText('api-4');
  await lab.getByRole('button', { name: 'Reiniciar simulação' }).click();
  await expect(lab).toContainText('node-3 em execução');
  await expect(stop).toBeDisabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('radio', { name: /O plano de controle detecta/ }).check();
  await page.getByRole('button', { name: 'Conferir meu raciocínio' }).click();
  await expect(page.getByText('Resposta correta neste exercício.')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Resposta correta neste exercício.')).toBeVisible();
});

test('KCNA detecta selector errado e valida o EndpointSlice da API', async ({ page }) => {
  await page.goto('/#/certificacao/kcna/semana/5');
  await page
    .getByRole('link', { name: 'Service sem endpoints: diagnosticar selector e readiness' })
    .click();
  const lab = page.getByRole('region', { name: 'Bancada de Service' });
  await lab.getByRole('button', { name: /Inspecionar Service/ }).click();
  await expect(lab).toContainText('0 selecionado(s), 0 pronto(s)');
  await lab.getByLabel('Selector proposto').selectOption('app=worker');
  await lab.getByRole('button', { name: 'Aplicar selector' }).click();
  await lab.getByRole('button', { name: 'Testar o Service portal' }).click();
  await expect(lab).toContainText('ele pertence ao worker');
  await lab.getByLabel('Selector proposto').selectOption('app=api');
  await lab.getByRole('button', { name: 'Aplicar selector' }).click();
  await expect(lab).not.toContainText('ele pertence ao worker');
  await expect(lab).toContainText('2 selecionado(s), 1 pronto(s)');
  await lab.getByRole('button', { name: 'Testar o Service portal' }).click();
  await expect(lab).toContainText('api-1 recebe tráfego');
  await page.getByRole('radio', { name: /Os dois destinos recebem tráfego/ }).check();
  await page.getByRole('button', { name: 'Conferir meu raciocínio' }).click();
  await expect(page.getByText('Vamos rever o raciocínio.')).toBeVisible();
});
