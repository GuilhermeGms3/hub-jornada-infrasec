const exercises: Record<
  number,
  { title: string; steps: string[]; commands: string; source: string }
> = {
  5: {
    title: 'Revise um deployment Bicep no seu grupo de estudo',
    steps: [
      'Use uma assinatura isolada e confirme que o grupo rg-az104-lab é seu. Salve o exemplo como main.bicep. Ele descreve uma VNet e uma sub-rede, sem VM ou IP público.',
      'Rode what-if, leia o escopo e confira que as únicas criações previstas são da rede planejada. Troque o prefixo da sub-rede para um intervalo contido na VNet e compare a prévia.',
      'Se decidir implantar em Azure, confira os recursos no Portal e registre a diferença entre o que-if e o estado final. Remova os recursos descartáveis pelo Portal após conferir nome e assinatura.',
    ],
    commands: [
      "@description('Prefixo IPv4 da sub-rede de laboratório')",
      "param subnetPrefix string = '10.57.1.0/24'",
      '',
      "resource network 'Microsoft.Network/virtualNetworks@2024-05-01' = {",
      "  name: 'vnet-az104-lab'",
      '  location: resourceGroup().location',
      '  properties: {',
      "    addressSpace: { addressPrefixes: ['10.57.0.0/16'] }",
      '    subnets: [',
      '      {',
      "        name: 'apps'",
      '        properties: {',
      '          addressPrefix: subnetPrefix',
      '        }',
      '      }',
      '    ]',
      '  }',
      '}',
      '',
      '# Depois de salvar main.bicep:',
      'az account show --output table',
      'az deployment group what-if -g rg-az104-lab --template-file main.bicep',
    ].join('\n'),
    source: 'https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/deploy-what-if',
  },
  7: {
    title: 'Compare rotas efetivas de uma NIC no Azure',
    steps: [
      'Use uma NIC ligada a uma VM de laboratório em execução. Substitua nic-app e rg-az104-lab pelos valores desse ambiente.',
      'No Portal, compare a tabela efetiva da NIC com o portal da tabela de rotas da sub-rede. Localize uma rota de sistema e uma rota definida pelo usuário.',
      'Para um IP de destino, anote prefixo e próximo salto. Compare com o teste a partir do próprio cliente e faça a mesma conferência no retorno.',
    ],
    commands: 'az network nic show-effective-route-table -g rg-az104-lab -n nic-app --output table',
    source:
      'https://learn.microsoft.com/en-us/cli/azure/network/nic#az-network-nic-show-effective-route-table',
  },
  8: {
    title: 'Compare regras efetivas antes de mexer na NSG',
    steps: [
      'Escolha a interface de uma VM de laboratório em execução. No Portal, abra as regras efetivas da interface e identifique as NSGs associadas.',
      'Inspecione também via Azure CLI. Para origem, destino, direção e porta do teste, compare as regras da sub-rede e da interface.',
      'Depois de ajustar uma regra em bancada, teste o fluxo autorizado e também uma origem ou porta que deve continuar bloqueada.',
    ],
    commands: 'az network nic list-effective-nsg -g rg-az104-lab -n nic-app --output json',
    source:
      'https://learn.microsoft.com/en-us/cli/azure/network/nic#az-network-nic-list-effective-nsg',
  },
};

export function Az104FieldPractice({ week }: { week: number }) {
  const exercise = exercises[week];
  if (!exercise) return null;
  return (
    <details className="available-unit">
      <summary>Prática complementar no Azure · {exercise.title}</summary>
      <ol>
        {exercise.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <pre>{exercise.commands}</pre>
      <a href={exercise.source}>Referência Microsoft Learn</a>
    </details>
  );
}
