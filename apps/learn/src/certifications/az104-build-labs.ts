import { field, type BuildLabDefinition } from './build-lab-model';

export const az104BuildLabs: BuildLabDefinition[] = [
  {
    id: 'az104-build-rbac',
    week: 1,
    title: 'Organize um grupo e conceda leitura de dados',
    scenario: (mode) => {
      const team = mode === 'guided' ? 'Auditoria' : 'Revisores';
      const user = mode === 'guided' ? 'ana' : 'bia';
      const container = mode === 'guided' ? 'relatorios' : 'comprovantes';
      return {
        topology: `A conta de Storage privada tem um contêiner ${container}. A identidade ${user} já existe no tenant. Crie o grupo de segurança ${team}, adicione essa identidade e dê ao grupo acesso de leitura a blobs somente nesse contêiner. Upload e acesso a outros contêineres devem continuar negados.`,
        steps: [
          {
            title: 'Modele a identidade no Entra ID',
            fields: [
              field(
                'group',
                'Nome do grupo de segurança',
                'Crie um grupo com o nome da equipe. Sua associação será direta.',
                team,
              ),
              field(
                'member',
                'Usuário adicionado ao grupo',
                'Escolha a identidade do enunciado. A simulação usa o identificador curto.',
                user,
              ),
            ],
          },
          {
            title: 'Crie a atribuição de acesso',
            fields: [
              field(
                'principal',
                'Grupo destinatário da atribuição',
                'O destinatário é o grupo, de modo que membros recebam a mesma permissão.',
                team,
              ),
              field(
                'role',
                'Papel Azure RBAC',
                'Escolha o papel de dados com leitura de blobs. Reader de gerenciamento não basta. Digite o nome em inglês.',
                'Storage Blob Data Reader',
              ),
              field(
                'scope',
                'Escopo da atribuição (container/<nome>)',
                'Restrinja a atribuição ao contêiner.',
                `container/${container}`,
              ),
            ],
          },
        ],
        checks: [
          {
            name: 'Leitura com identidade da equipe',
            needs: ['group', 'member', 'principal', 'role', 'scope'],
            success: 'GET no contêiner permitido pelo papel de dados.',
            failure: 'A cadeia usuário → grupo → papel de dados → contêiner está incompleta.',
          },
          {
            name: 'Acesso mínimo',
            needs: ['role', 'scope', 'principal'],
            success: 'Upload e leitura de outro contêiner permanecem fora da atribuição.',
            failure: 'Confira o papel, destinatário e escopo antes de conceder acesso.',
          },
        ],
      };
    },
  },
  {
    id: 'az104-build-storage',
    week: 4,
    title: 'Crie Storage com recuperação de Blob',
    scenario: (mode) => {
      const account = mode === 'guided' ? 'az104arquivoslab' : 'az104auditoriastg';
      const days = mode === 'guided' ? '14' : '21';
      return {
        topology: `Uma assinatura de estudo tem grupo rg-dados e uma região com ZRS. Crie a conta de simulação ${account} no grupo rg-dados, do tipo StorageV2, com dados distribuídos por zonas na região primária. Crie contêiner arquivos sem acesso anônimo. Preserve versões anteriores após sobrescrita e retenha blobs apagados por ${days} dias.`,
        steps: [
          {
            title: 'Crie a conta',
            fields: [
              field(
                'account',
                'Nome da conta de Storage',
                'Use o nome definido para a conta. Nomes reais precisam ser únicos no Azure.',
                account,
              ),
              field(
                'rg',
                'Grupo de recursos',
                'A conta pertence ao grupo existente do enunciado.',
                'rg-dados',
              ),
              field(
                'kind',
                'Tipo da conta',
                'Use conta de uso geral v2, identificada como StorageV2.',
                'StorageV2',
              ),
              field(
                'redundancy',
                'Redundância',
                'Escolha a sigla que distribui dados entre zonas da mesma região.',
                'ZRS',
              ),
            ],
          },
          {
            title: 'Configure contêiner e proteção',
            fields: [
              field(
                'container',
                'Nome do contêiner',
                'Crie o contêiner solicitado na conta de Storage.',
                'arquivos',
              ),
              field(
                'anonymous',
                'Permitir acesso anônimo a blobs na conta (sim/não)',
                'Impeça que os contêineres desta conta autorizem acesso anônimo.',
                'não',
                'value',
                ['nao', 'false'],
              ),
              field(
                'versioning',
                'Versionamento de Blob (sim/não)',
                'Ative a opção que guarda versões ao sobrescrever arquivos.',
                'sim',
                'value',
                ['true'],
              ),
              field(
                'days',
                'Soft delete de Blob (dias)',
                'Informe o período de retenção em dias para blobs deletados.',
                days,
              ),
            ],
          },
        ],
        checks: [
          {
            name: 'Conta e redundância',
            needs: ['account', 'rg', 'kind', 'redundancy'],
            success: 'Conta GPv2 no grupo previsto com cópias entre zonas.',
            failure: 'Revise o tipo, a redundância e a localização administrativa da conta.',
          },
          {
            name: 'Privacidade e recuperação',
            needs: ['account', 'kind', 'container', 'anonymous', 'versioning', 'days'],
            success:
              'Leitura anônima bloqueada; versão anterior e objeto deletado retidos conforme política.',
            failure: 'Confira contêiner, bloqueio anônimo, versionamento e retenção.',
          },
        ],
      };
    },
  },
  {
    id: 'az104-build-vm',
    week: 5,
    title: 'Provisione uma VM privada',
    scenario: (mode) => {
      const name = mode === 'guided' ? 'vm-app' : 'vm-batch';
      const zone = mode === 'guided' ? '1' : '2';
      const size = mode === 'guided' ? 'Standard_B2s' : 'Standard_D2s_v5';
      return {
        topology: `A VNet vnet-lab e a sub-rede apps já existem no grupo rg-compute. A região de bancada suporta ${size} e a zona ${zone}. Crie ${name} com Ubuntu 24.04 LTS, nome e tamanho pedidos, NIC em vnet-lab/apps, sem IP público. Use autenticação por chave SSH, sem cadastrar uma chave real, e disco de dados separado de 64 GiB.`,
        steps: [
          {
            title: 'Configure a instância',
            fields: [
              field('vm', 'Nome da VM', 'Use o nome pedido para o recurso de computação.', name),
              field(
                'image',
                'Imagem do sistema operacional',
                'Escolha a distribuição e versão LTS pedidas.',
                'Ubuntu 24.04 LTS',
              ),
              field('size', 'SKU da VM', 'Use o identificador de SKU exigido no cenário.', size),
              field('zone', 'Zona de disponibilidade', 'Digite o número da zona fornecida.', zone),
            ],
          },
          {
            title: 'Vincule rede, acesso e armazenamento',
            fields: [
              field(
                'nic',
                'Rede da NIC (VNet/sub-rede)',
                'Vincule a NIC à rede virtual e à sub-rede existentes.',
                'vnet-lab/apps',
              ),
              field(
                'public',
                'IP público na NIC (sim/não)',
                'O host deve ser privado.',
                'não',
                'value',
                ['nao', 'false'],
              ),
              field(
                'auth',
                'Método de autenticação',
                'Cadastre somente o método; a bancada não recebe chaves nem senhas.',
                'chave SSH',
                'value',
                ['SSH'],
              ),
              field(
                'disk',
                'Disco de dados (GiB)',
                'Dimensione o disco separado do disco do sistema.',
                '64',
              ),
            ],
          },
        ],
        checks: [
          {
            name: 'Configuração da instância',
            needs: ['vm', 'image', 'size', 'zone', 'disk'],
            success: 'VM e disco de dados correspondem ao desenho da bancada.',
            failure: 'Confira imagem, SKU, zona e disco de dados.',
          },
          {
            name: 'Acesso administrativo privado',
            needs: ['vm', 'nic', 'public', 'auth'],
            success:
              'A VM fica na sub-rede de aplicação, sem IP público e com método SSH por chave.',
            failure: 'Confira associação à sub-rede, IP público e método de autenticação.',
          },
        ],
      };
    },
  },
  {
    id: 'az104-build-network',
    week: 8,
    title: 'Monte uma VNet com sub-rede e NSG',
    scenario: (mode) => {
      const block = mode === 'guided' ? '10.20' : '10.40';
      const origin = mode === 'guided' ? '10.90.0.0/16' : '10.91.0.0/16';
      return {
        topology: `No grupo rg-app já selecionado, crie vnet-app ${block}.0.0/16 e sub-rede apps ${block}.1.0/24. Associe nsg-app à sub-rede. Uma aplicação já preparada escuta em ${block}.1.4:443. Permita entrada TCP/443 apenas da origem ${origin}; o tráfego já tem caminho IP e precisa ser filtrado inclusive se a origem estiver em rede emparelhada. Use Allow 100 e Deny 200 para o restante de TCP/443 nessa sub-rede.`,
        steps: [
          {
            title: 'Crie a rede e reserve o espaço da sub-rede',
            fields: [
              field(
                'vnet',
                'Nome da rede virtual',
                'A VNet é a rede pai. Defina primeiro nome e bloco.',
                'vnet-app',
              ),
              field(
                'space',
                'CIDR da VNet',
                'Informe prefixo IPv4/CIDR, com /16 neste cenário.',
                `${block}.0.0/16`,
              ),
              field(
                'subname',
                'Nome da sub-rede',
                'A sub-rede se chama apps e pertence à VNet recém-criada.',
                'apps',
              ),
              field(
                'subnet',
                'CIDR da sub-rede apps',
                'Use o /24 pedido, totalmente contido no espaço da VNet.',
                `${block}.1.0/24`,
              ),
            ],
          },
          {
            title: 'Associe e defina as regras de entrada',
            fields: [
              field(
                'nsg',
                'NSG associada à sub-rede apps',
                'Associe o filtro à sub-rede. Use o nome do enunciado.',
                'nsg-app',
              ),
              field(
                'allow',
                'Regra 1 · prioridade ação protocolo origem porta-destino',
                'Digite os cinco campos em uma linha. A prioridade menor é avaliada primeiro.',
                `100 Allow TCP ${origin} 443`,
              ),
              field(
                'deny',
                'Regra 2 · prioridade ação protocolo origem porta-destino',
                'Adicione negação de qualquer origem na porta especificada com prioridade posterior à permissão. Use Any.',
                '200 Deny TCP Any 443',
                'value',
                ['200 Deny TCP * 443'],
              ),
            ],
          },
        ],
        checks: [
          {
            name: 'VNet e sub-rede',
            needs: ['vnet', 'space', 'subname', 'subnet'],
            success: 'Sub-rede apps foi criada no intervalo reservado dentro da VNet.',
            failure: 'Confira nome da sub-rede e relação entre o /24 e a VNet.',
          },
          {
            name: 'HTTPS permitido e bloqueado',
            needs: ['vnet', 'space', 'subname', 'subnet', 'nsg', 'allow', 'deny'],
            success:
              'Origem corporativa casa com Allow 100; outras origens casam com Deny 200 antes das regras padrão.',
            failure:
              'Confira associação, ordem, origem e porta. Uma permissão isolada pode deixar passar outras origens da VirtualNetwork.',
          },
        ],
      };
    },
  },
  {
    id: 'az104-build-monitor',
    week: 10,
    title: 'Envie logs e configure um alerta',
    scenario: (mode) => {
      const vm = mode === 'guided' ? 'vm-api' : 'vm-batch';
      const window = mode === 'guided' ? '5' : '15';
      const threshold = mode === 'guided' ? '85' : '75';
      return {
        topology: `Já existem a VM ${vm} e o recurso de rede nsg-app com categoria NetworkSecurityGroupEvent disponível. Configure o workspace law-operacao no grupo rg-ops e envie os logs dessa categoria para ele. Crie ação para o plantão (grupo ag-plantao, e-mail noc@example.com) e um alerta na VM de Percentual de CPU médio > ${threshold}% em janela de ${window} minutos.`,
        steps: [
          {
            title: 'Crie o destino de logs',
            fields: [
              field(
                'workspace',
                'Workspace no grupo rg-ops',
                'Use um workspace Log Analytics como destino das consultas.',
                'law-operacao',
              ),
              field(
                'source',
                'Origem do diagnostic setting',
                'Abra as configurações de diagnóstico do recurso que emite eventos da rede.',
                'nsg-app',
              ),
              field(
                'category',
                'Categoria coletada',
                'Selecione a categoria exata de eventos de NSG indicada no enunciado.',
                'NetworkSecurityGroupEvent',
              ),
              field(
                'destination',
                'Workspace escolhido no diagnostic setting',
                'Associe a coleta ao workspace criado no primeiro campo.',
                'law-operacao',
              ),
            ],
          },
          {
            title: 'Conecte o sinal à notificação',
            fields: [
              field(
                'recipient',
                'E-mail do grupo ag-plantao',
                'Cadastre o destinatário fictício no grupo de ações.',
                'noc@example.com',
              ),
              field(
                'alert',
                'Alerta · recurso métrica agregação operador limiar janela (números sem unidade)',
                'Informe o nome da VM, a métrica CPU, a agregação Média, o operador e os dois números.',
                `${vm} CPU Média > ${threshold} ${window}`,
                'value',
                [`${vm} CPU Media > ${threshold} ${window}`],
              ),
              field(
                'action',
                'Grupo de ações associado ao alerta',
                'Associe a regra de alerta de métrica ao grupo criado.',
                'ag-plantao',
              ),
            ],
          },
        ],
        checks: [
          {
            name: 'Logs no destino',
            needs: ['workspace', 'source', 'category', 'destination'],
            success: 'O evento de rede chega à categoria e ao workspace previstos.',
            failure: 'Confira origem, categoria e workspace escolhido no diagnóstico.',
          },
          {
            name: 'Alerta e entrega',
            needs: ['recipient', 'alert', 'action'],
            success:
              'CPU acima do limiar na janela dispara a condição e encaminha ao plantão simulado.',
            failure: 'Confira recurso, agregação, limiar, janela e grupo de ações.',
          },
        ],
      };
    },
  },
];
