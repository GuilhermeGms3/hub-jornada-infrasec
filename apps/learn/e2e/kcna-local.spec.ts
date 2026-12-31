import { expect, test } from '@playwright/test';

test('KCNA local corrige JSON no navegador e invalida o resultado ao editar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/certificacao/kcna/semana/4/aula/kcna-node-failure');
  const lab = page.getByRole('region', { name: 'Cluster local · falha de nó' });
  const correct = lab.getByRole('button', { name: 'Corrigir evidências' });
  await expect(correct).toBeDisabled();
  const json = (text: string) => ({
    name: 'coleta.json',
    mimeType: 'application/json',
    buffer: Buffer.from(text),
  });
  await lab.getByLabel('Arquivo Antes').setInputFiles(json('texto inválido'));
  await lab.getByLabel('Arquivo Depois').setInputFiles(json('{"kind":"List","items":[]}'));
  await correct.click();
  await expect(lab.getByRole('alert')).toContainText('Importe os dois arquivos JSON');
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
  await lab.getByLabel('Arquivo Antes').setInputFiles(json(before));
  await lab.getByLabel('Arquivo Depois').setInputFiles(json(before));
  await correct.click();
  await expect(lab.getByRole('status')).toContainText('Revise as evidências');
  await lab.getByLabel('Arquivo Antes').setInputFiles(json(before));
  await lab.getByLabel('Arquivo Depois').setInputFiles(json(after));
  await correct.click();
  await expect(lab.getByRole('status')).toContainText('Evidências compatíveis');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('CCNA importa TXT e retoma a última correção pela certificação', async ({ page }) => {
  await page.goto('/#/certificacao/ccna/semana/6');
  const lab = page.getByRole('region', { name: 'Importação e correção do laboratório' });
  const file = lab.getByLabel('Arquivo da bancada');
  await file.setInputFiles({
    name: 'errado.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{}'),
  });
  await expect(lab.getByRole('status')).toHaveText(
    'Escolha um arquivo .txt com conteúdo e até 160 kB.',
  );
  await file.setInputFiles({
    name: 'ospf.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from(
      '2.2.2.2 1 FULL/DR 00:00:39 10.0.12.2 Gi0/1\nO 192.168.20.0/24 [110/2] via 10.0.12.2, Gi0/1',
    ),
  });
  await lab.getByRole('button', { name: 'Corrigir evidências' }).click();
  await expect(lab.getByText('Evidências compatíveis com o resultado esperado.')).toBeVisible();
  await page.goto('/#/certificacao/ccna');
  const resume = page.getByRole('region', { name: 'Correções dos laboratórios' });
  await expect(resume).toContainText('2/2 critérios confirmados');
  await resume.getByRole('link', { name: 'OSPFv2' }).click();
  await expect(lab.getByText(/Última correção salva/)).toBeVisible();
  const envelope = await page.evaluate(() => localStorage.getItem('infrasec-learn:v1'));
  expect(envelope).not.toContain('10.0.12.2');
});
