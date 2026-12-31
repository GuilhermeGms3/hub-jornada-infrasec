import { field, type BuildLabDefinition } from './build-lab-model';

export const ccnaFoundationLabs: BuildLabDefinition[] = [
  {
    id: 'ccna-build-edge',
    week: 1,
    title: 'Primeira LAN no Packet Tracer',
    scenario: (mode) => {
      const lan = mode === 'guided' ? '192.0.2' : '198.51.100';
      return {
        topology: `PC-A (.10) e PC-B (.11) em um 2960. Ligue também Gi0/0 de R1 (2911) ao switch. Use ${lan}.0/24 e gateway ${lan}.1. Configure Gi0/0 e mantenha as três portas do switch na VLAN padrão.`,
        steps: [
          {
            title: 'Configure e habilite a interface do gateway',
            fields: [
              field(
                'edge',
                'R1 · interface Gi0/0',
                'Atribua endereço e máscara. Habilite a interface.',
                `ip address ${lan}.1 255.255.255.0\nno shutdown`,
                'commands',
              ),
            ],
          },
        ],
        checks: [
          {
            name: 'Configuração do gateway da LAN',
            needs: ['edge'],
            success: 'Gi0/0 tem o endereço e a máscara pedidos.',
            failure: 'Confira máscara, endereço e shutdown administrativo.',
          },
        ],
      };
    },
  },
  {
    id: 'ccna-build-packet',
    week: 1,
    title: 'A vida de um pacote entre duas LANs',
    scenario: (mode) => {
      const [left, right] =
        mode === 'guided' ? ['192.0.2', '198.51.100'] : ['198.51.100', '203.0.113'];
      return {
        topology: `PC-A ${left}.10/24 → R1 Gi0/0; R1 Gi0/1 ← PC-B ${right}.20/24. Em cada LAN use .1 como gateway. Use um roteador 2911 e configure as duas interfaces. As redes são diretamente conectadas.`,
        steps: [
          {
            title: 'Configure uma interface em cada LAN',
            fields: [
              field(
                'left',
                'R1 · interface Gi0/0',
                'Use o endereço do gateway da LAN A.',
                `ip address ${left}.1 255.255.255.0\nno shutdown`,
                'commands',
              ),
              field(
                'right',
                'R1 · interface Gi0/1',
                'Use o endereço do gateway da LAN B.',
                `ip address ${right}.1 255.255.255.0\nno shutdown`,
                'commands',
              ),
            ],
          },
        ],
        checks: [
          {
            name: 'Configuração das duas LANs conectadas',
            needs: ['left', 'right'],
            success: 'Cada interface tem o endereço correto para a sua LAN.',
            failure: 'Compare endereços, máscaras e estado administrativo em ambas as interfaces.',
          },
        ],
      };
    },
  },
  {
    id: 'ccna-build-vlsm',
    week: 2,
    title: 'Aloque /27 e /28 sem sobreposição',
    scenario: (mode) => {
      const lan = mode === 'guided' ? '192.0.2' : '198.51.100';
      const start = mode === 'guided' ? 64 : 128;
      return {
        topology: `Use ${lan}.${start}/26. A LAN A precisa de 23 endereços utilizáveis e a B de 12, incluindo gateway. Aloque sequencialmente do maior bloco ao menor. R1 (2911) usa o primeiro host de cada rede em Gi0/0 e Gi0/1, respectivamente. Coloque um PC no segundo host de cada LAN, com cabo automático.`,
        steps: [
          {
            title: 'Converta o plano de endereços em configuração',
            fields: [
              field(
                'left',
                'R1 · gateway da LAN A',
                'Para 23 hosts, aloque 32 endereços. Comece no início do bloco dado.',
                `ip address ${lan}.${start + 1} 255.255.255.224\nno shutdown`,
                'commands',
              ),
              field(
                'right',
                'R1 · gateway da LAN B',
                'Some 32 para achar a próxima rede. Use uma máscara que comporte 12 hosts.',
                `ip address ${lan}.${start + 33} 255.255.255.240\nno shutdown`,
                'commands',
              ),
            ],
          },
        ],
        checks: [
          {
            name: 'Plano VLSM aplicado ao gateway',
            needs: ['left', 'right'],
            success: 'O /27 e o /28 estão nas interfaces esperadas.',
            failure: 'Recalcule os limites dos blocos e confira a primeira posição utilizável.',
          },
        ],
      };
    },
  },
];
