import { expect, test } from '@playwright/test';

test('KCNA local corrige JSON no navegador e invalida o resultado ao editar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/certificacao/kcna/semana/4/aula/kcna-node-failure');
  const lab = page.getByRole('region', { name: 'Cluster local · falha de nó' });
  const correct = lab.getByRole('button', { name: 'Corrigir evidências' });
  await expect(correct).toBeDisabled();
  await lab.getByLabel('Antes').fill('texto inválido');
  await lab.getByLabel('Depois').fill('{"kind":"List","items":[]}');
  await correct.click();
  await expect(lab.getByRole('status')).toContainText('Cole as duas listas JSON');
  const node = (name: string, status: string) => ({
    kind: 'Node',
    metadata: { name },
    status: { conditions: [{ type: 'Ready', status }] },
  });
  const pod = (nodeName: string, uid: string) => ({
    kind: 'Pod',
    metadata: { namespace: 'kcna-node', uid, labels: { app: 'api' } },
    spec: { nodeName },
    status: { conditions: [{ type: 'Ready', status: 'True' }] },
  });
  const worker = 'infrasec-kcna-worker';
  const spare = 'infrasec-kcna-worker2';
  const before = JSON.stringify({
    kind: 'List',
    items: [node(worker, 'True'), pod(worker, 'uid-original')],
  });
  const after = JSON.stringify({
    kind: 'List',
    items: [node(worker, 'Unknown'), node(spare, 'True'), pod(spare, 'uid-replacement')],
  });
  await lab.getByLabel('Antes').fill(before);
  await expect(lab.getByRole('status')).toHaveCount(0);
  await lab.getByLabel('Depois').fill(before);
  await correct.click();
  await expect(lab.getByRole('status')).toContainText('Revise as evidências');
  await lab.getByLabel('Depois').fill(after);
  await correct.click();
  await expect(lab.getByRole('status')).toContainText('Evidências compatíveis');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
