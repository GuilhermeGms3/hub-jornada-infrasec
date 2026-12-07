import { lesson } from './authoring';

type Question = [
  id: string,
  domain: string,
  prompt: string,
  correct: [string, string],
  second: [string, string],
  third: [string, string],
];
const cases: Question[] = [
  [
    'guest',
    'Identidade',
    'O convidado aceitou o convite e abre o portal. Precisa ler os recursos de um único grupo, sem editar. Qual atribuição é adequada?',
    [
      'Reader nesse grupo de recursos',
      'Reader no grupo concede somente a leitura de gerenciamento solicitada.',
    ],
    ['Contributor na assinatura', 'Permite mudanças e cobre mais recursos do que o necessário.'],
    ['Storage Blob Data Owner', 'É uma função de dados de Blob, não de leitura geral do grupo.'],
  ],
  [
    'lock',
    'Governança',
    'Um Owner consegue editar uma VM mas não excluí-la. O Activity Log informa ScopeLocked. Onde localizar a causa?',
    [
      'Locks no recurso e nos escopos superiores',
      'Um lock herdado pode impedir a exclusão, mesmo para um Owner.',
    ],
    ['Camada do Blob', 'Tier de Blob não determina operações sobre a VM.'],
    ['Registro MX', 'DNS não controla exclusão pelo plano de gerenciamento.'],
  ],
  [
    'shares',
    'Storage',
    'A equipe precisa acessar os mesmos arquivos por SMB com controle por identidade. Qual serviço usar?',
    ['Azure Files', 'Azure Files oferece compartilhamentos SMB em configurações compatíveis.'],
    ['Blob Archive', 'Objetos arquivados não se comportam como um share SMB.'],
    ['Container Registry', 'ACR armazena imagens e artefatos.'],
  ],
  [
    'storage-region',
    'Storage',
    'É preciso poder ler da região secundária pelo endpoint de leitura em caso de falha de uma região, mantendo cópias com redundância de zona na primária. Que opção avaliar?',
    [
      'RA-GZRS',
      'Combina redundância de zona na primária, réplica geográfica e acesso de leitura à secundária conforme suporte.',
    ],
    ['LRS', 'As cópias são locais.'],
    ['ZRS', 'Distribui na mesma região, sem secundária geográfica.'],
  ],
  [
    'deploy',
    'Computação',
    'A equipe quer prever mudanças de um template existente antes de gravá-las. Qual operação ajuda?',
    ['What-if no grupo esperado', 'Mostra mudanças previstas no mesmo escopo do deployment.'],
    ['Swap do slot sem prévia', 'Executa outra operação e não inspeciona o template.'],
    ['IP Flow Verify', 'Analisa regras de conectividade e não o diff do template.'],
  ],
  [
    'container',
    'Computação',
    'Um contêiner de processamento temporário deve iniciar por demanda, sem cluster próprio, e terminar ao concluir. O que avaliar primeiro?',
    [
      'Azure Container Instances',
      'ACI encaixa execução pontual de contêiner com configuração simples.',
    ],
    ['Azure Container Registry apenas', 'O registro armazena a imagem e não executa o contêiner.'],
    ['Azure DNS privado', 'Só trata resolução de nomes.'],
  ],
  [
    'nsg-priority',
    'Redes',
    'Na mesma NSG, regras para TCP/443 coincidem. Deny tem prioridade 100 e Allow 200; ambas valem para o IP. Qual é o efeito?',
    ['Deny 100 prevalece', 'Menor valor é avaliado primeiro entre regras correspondentes.'],
    ['Allow 200 prevalece', 'Número maior é avaliado depois.'],
    ['O cliente escolhe a regra', 'A regra é determinada na política efetiva.'],
  ],
  [
    'private-resolution',
    'Redes',
    'Um endpoint privado funciona na VNet A. Na VNet B já há caminho IP e o mesmo nome resolve para IP público. O que testar?',
    [
      'Vínculo ou encaminhamento DNS da VNet B à zona privada',
      'O caminho IP não substitui a resolução para o endereço privado.',
    ],
    ['Permissão Contributor em todos os grupos', 'Não altera o resultado da consulta.'],
    ['Aumentar o pool de backends', 'Balanceamento não é a evidência que falhou.'],
  ],
  [
    'alerts',
    'Monitoramento',
    'Por causa de manutenção, a equipe quer suprimir notificações em horário definido e manter a avaliação do sinal. O que configurar?',
    [
      'Regra de processamento de alertas',
      'Pode suprimir grupos de ações na janela sem desativar a avaliação.',
    ],
    ['Excluir o workspace', 'Remove coleta e não preserva observabilidade.'],
    ['Desativar permanentemente a regra de alerta', 'Interrompe também a avaliação desejada.'],
  ],
  [
    'restore',
    'Recuperação',
    'O time precisa provar que o serviço sobe após falha regional sem desviar tráfego real. Qual evidência atende?',
    [
      'Test failover em VNet isolada e verificação do serviço',
      'Valida ativações e dependências em isolamento.',
    ],
    ['Apenas job de replicação saudável', 'Replicação não prova disponibilidade da aplicação.'],
    ['Excluir a instância primária', 'É uma mudança destrutiva e não é necessária para o teste.'],
  ],
];

export const az104CheckpointLessons = cases.map(
  ([id, domain, prompt, correct, second, third], index) => {
    const options = [correct, second, third];
    const offset = index % options.length;
    return lesson(
      'az104-check-' + id,
      'Caso de avaliação · ' + domain,
      [
        'Decida com base no objetivo operacional, no escopo e na evidência apresentada.',
        'Identifique qual camada ou plano é afetado. Uma mudança em outra camada pode deixar o erro intacto.',
        'Verifique a explicação após registrar sua resposta e retome o domínio indicado quando necessário.',
      ],
      prompt,
      [
        'Identifique a operação exata.',
        'Compare o escopo dos controles.',
        'Formule um reteste que demonstre o resultado.',
      ],
      'Use a questão para registrar sua hipótese e a correção para conferir seu raciocínio.',
      'Refaça com um recurso ou escopo diferente e anote as duas evidências decisivas.',
      'Reabra a aula do domínio e explique por que cada alternativa falha.',
      prompt,
      [...options.slice(offset), ...options.slice(0, offset)],
      (options.length - offset) % options.length,
      'https://learn.microsoft.com/pt-br/credentials/certifications/resources/study-guides/az-104',
      'InfraSec · avaliação formativa AZ-104 · conteúdo autoral',
    );
  },
);
