import { expect, test } from '@playwright/test';

const week2 = '/#/certificacao/ccna/semana/2';

test('publica aula nativa e salva a correção do Packet Tracer', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(week2);
  await page.getByRole('link', { name: 'Do plano IPv4 à configuração: /27 e /28' }).click();
  await expect(page.getByRole('heading', { name: 'Entenda o mecanismo' })).toBeVisible();
  await page.getByRole('button', { name: 'Mostrar raciocínio do exemplo' }).click();
  await expect(
    page.getByText('A recebe 203.0.113.64/27, hosts .65–.94, broadcast .95.'),
  ).toBeVisible();
  await page.goto(week2);
  const lab = page.getByRole('region', { name: 'Aloque /27 e /28 sem sobreposição' });
  await lab.getByText('Montar no Packet Tracer e importar evidências', { exact: true }).click();
  await lab.getByText('Topologia complementar do acervo', { exact: true }).click();
  await lab.getByLabel('Conferir Day 15 Lab - VLSM.pkt').setInputFiles({
    name: 'Day 15 Lab - VLSM.pkt',
    mimeType: 'application/octet-stream',
    buffer: Buffer.alloc(50503),
  });
  await expect(lab.getByText('O conteúdo diverge do inventário.')).toBeVisible();
  const config = lab.getByLabel('R1 · Running Config exportada');
  const commands =
    'hostname R1\n!\ninterface GigabitEthernet0/0\n ip address 192.0.2.65 255.255.255.224\n!\ninterface GigabitEthernet0/1\n ip address 192.0.2.97 255.255.255.240\n!';
  const submit = lab.getByRole('button', { name: 'Corrigir evidências' });
  await config.setInputFiles({
    name: 'R1.cfg',
    mimeType: 'text/plain',
    buffer: Buffer.from(commands.replace('255.255.255.240', '255.255.255.0')),
  });
  await submit.click();
  await expect(lab.getByText('Pendente — R1 · gateway da LAN B')).toBeVisible();
  await config.setInputFiles({
    name: 'R1.cfg',
    mimeType: 'text/plain',
    buffer: Buffer.from(commands),
  });
  await submit.click();
  await page.reload();
  await lab.getByText('Montar no Packet Tracer e importar evidências', { exact: true }).click();
  await expect(lab.getByText('Confirmado — R1 · gateway da LAN B')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('simulado de fundamentos guarda o resultado e alimenta a revisão após recarregar', async ({
  page,
}) => {
  await page.goto(week2);
  const exam = page.getByRole('region', { name: 'Simulado CCNA', exact: true });
  await exam.getByRole('button', { name: 'Iniciar simulado' }).click();
  await expect(exam.getByText(/Questão 1 de 10/)).toBeVisible();
  page.once('dialog', (dialog) => dialog.accept());
  await exam.getByRole('button', { name: 'Encerrar e corrigir' }).click();
  await page.reload();
  await expect(exam.getByText(/0\/10 acertos/)).toBeVisible();
  const review = page.getByRole('region', { name: 'Revisão pelos erros' });
  await expect(review.getByText(/10 pendência/)).toBeVisible();
  await review.getByLabel('Cabo, porta e estado na outra ponta', { exact: true }).check();
  await review.getByRole('button', { name: 'Corrigir revisão' }).click();
  await expect(review.getByText(/Esta pendência foi concluída/)).toBeVisible();
  await review.getByRole('button', { name: 'Continuar revisão' }).click();
  await expect(review.getByText(/9 pendência/)).toBeVisible();
  await page.goto('/#/certificacao/ccna/semana/12');
  await expect(page.getByRole('button', { name: 'Iniciar simulado' })).toBeVisible();
  await expect(page.getByText(/9 pendência/)).toHaveCount(0);
});
