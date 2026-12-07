import { test, expect } from '@playwright/test';

test('Packet Tracer importa uma exportação de configuração e retoma a correção', async ({
  page,
}) => {
  await page.goto('/#/certificacao/ccna/semana/2');
  const lab = page.getByRole('region', { name: 'DHCP para uma LAN nova', exact: true });
  await lab.getByText('Montar no Packet Tracer e importar evidências', { exact: true }).click();
  await lab.getByLabel('R1 · Running Config exportada').setInputFiles({
    name: 'R1-running-config.cfg.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from(
      'hostname R1\nip dhcp excluded-address 192.0.2.1 192.0.2.20\nip dhcp pool LAN\n network 192.0.2.0 255.255.255.0\n default-router 192.0.2.1\n dns-server 203.0.113.53\n!\ninterface GigabitEthernet0/0\n ip address 192.0.2.1 255.255.255.0\n!\nend\n',
    ),
  });
  await lab.getByRole('button', { name: 'Corrigir evidências' }).click();
  await expect(lab.getByText('Última correção salva', { exact: false })).toBeVisible();
  await page.goto('/#/certificacao/ccna');
  await page.getByRole('link', { name: 'DHCP para uma LAN nova · bancada externa' }).click();
  await lab.getByText('Montar no Packet Tracer e importar evidências', { exact: true }).click();
  await expect(lab.getByText('Confirmado', { exact: false })).toHaveCount(3);
});

test('Azure corrige o JSON do laboratório e guarda só o resultado de cada critério', async ({
  page,
}) => {
  await page.goto('/#/certificacao/az104/semana/8');
  const lab = page.getByRole('region', { name: 'Monte uma VNet com sub-rede e NSG', exact: true });
  await lab.getByText('Montar no Azure e importar evidências', { exact: true }).click();
  const file = lab.getByLabel('JSON do coletor Azure');
  await file.setInputFiles({
    name: 'az104-network-guided.json',
    mimeType: 'application/json',
    buffer: Buffer.from(
      JSON.stringify({
        version: 1,
        lab: 'az104-build-network',
        mode: 'guided',
        values: {
          vnet: 'vnet-app',
          space: '10.20.0.0/16',
          subname: 'apps',
          subnet: '10.20.1.0/24',
          nsg: 'nsg-app',
          allow: '100 Allow TCP 10.90.0.0/16 443',
          deny: '200 Deny TCP * 443',
        },
      }),
    ),
  });
  await lab.getByRole('button', { name: 'Corrigir evidências' }).click();
  await expect(lab.getByText('Confirmado', { exact: false })).toHaveCount(7);
  const saved = await page.evaluate(
    () =>
      JSON.parse(localStorage.getItem('infrasec-learn:v1')!).certifications.labs[
        'real-az104-build-network'
      ],
  );
  expect(Object.keys(saved).sort()).toEqual(['at', 'passed', 'version']);
});
