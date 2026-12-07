import { configurationLab } from './configuration-lab';
import type { NetworkLab } from './network-lab-authoring';

const labs: Record<number, NetworkLab[]> = {
  1: [
    configurationLab(
      'Azure · Identidade e RBAC',
      'Tenant de estudo com grupo piloto e conta de Storage privada. Operações usam identidades fictícias e escopos isolados.',
      [
        {
          id: 'az104-lab-rbac',
          title: 'Grupo vê o recurso, mas o download falha',
          symptom:
            'O grupo Auditoria vê a conta no Portal com Reader. O download do contêiner relatórios retorna 403 usando Entra ID.',
          setting: 'IAM de relatórios',
          initial: 'somente Reader herdado',
          target: 'Storage Blob Data Reader no contêiner relatórios',
          before: 'Download por Entra ID: 403.',
          after: 'Download: 200. Upload com a mesma identidade: 403.',
          explanation:
            'Atribua o papel de dados no escopo do contêiner. Reteste a mesma operação com a mesma identidade.',
        },
        {
          id: 'az104-lab-sspr',
          title: 'Usuário com métodos registrados fora do piloto',
          symptom: 'O helpdesk precisa testar SSPR com a equipe de campo antes da adoção ampla.',
          setting: 'Escopo SSPR',
          initial: 'somente grupo Laboratório Antigo',
          target: 'somente grupo Campo Piloto',
          before: 'Usuária do grupo Campo Piloto: fora da política.',
          after: 'Usuária de Campo Piloto está no escopo. Grupo Produção segue fora.',
          explanation:
            'Ajuste o escopo à população autorizada. A presença de métodos registrados só atende outra etapa do fluxo.',
        },
      ],
    ),
  ],
  2: [
    configurationLab(
      'Azure · Governança e custos',
      'A assinatura de laboratório tem uma política de localização e um orçamento com alerta de previsão.',
      [
        {
          id: 'az104-lab-policy',
          title: 'Deployment em localização bloqueada',
          symptom:
            'O recurso exige região aprovada. O erro cita a política vigente e a região solicitada está fora dos parâmetros.',
          setting: 'Parâmetro location do deployment',
          initial: 'região fora da lista',
          target: 'região permitida com suporte ao serviço',
          before: 'RequestDisallowedByPolicy.',
          after: 'Validação do deployment passa; a política segue ativa.',
          explanation:
            'Ajuste o destino do recurso sem excluir uma política que está cumprindo o requisito.',
        },
        {
          id: 'az104-lab-budget',
          title: 'Previsão excede teto sem notificação',
          symptom:
            'O gasto real ainda está abaixo do teto. A equipe quer ser notificada pela previsão de fechamento.',
          setting: 'Condição do orçamento',
          initial: 'somente custo real',
          target: 'alerta de custo previsto com destinatário de teste',
          before: 'Previsão acima do teto sem notificação.',
          after:
            'Previsão acima do limite gera notificação; recursos continuam registrados como ativos.',
          explanation:
            'Escolha sinal previsto. Trate interrupção de recursos como decisão operacional própria.',
        },
      ],
    ),
  ],
  3: [
    configurationLab(
      'Azure · Storage e acesso temporário',
      'Uma conta recebe relatórios e usa uma rede autorizada. Outra conta armazena relatórios existentes com requisitos de disponibilidade por zona.',
      [
        {
          id: 'az104-lab-sas',
          title: 'Envio temporário recebe 403',
          symptom:
            'A rede e a validade da SAS estão corretas. O cliente precisa criar um blob novo em um ponto de entrega.',
          setting: 'SAS do ponto de entrega',
          initial: 'somente leitura',
          target: 'criação e escrita no escopo de entrega, com expiração curta',
          before: 'PUT do blob de teste: 403.',
          after: 'PUT no escopo previsto: 201. GET e acesso fora do escopo: 403.',
          explanation:
            'Autorize somente as operações necessárias ao método de upload, mantendo janela curta e escopo restrito.',
        },
        {
          id: 'az104-lab-zrs',
          title: 'Conta de estudo depende de um único local',
          symptom:
            'O requisito é sobreviver à indisponibilidade de uma zona na mesma região. Conta e região da bancada suportam ZRS.',
          setting: 'Redundância da conta de relatórios',
          initial: 'LRS',
          target: 'ZRS',
          before: 'Cópias dependem de um único local primário.',
          after:
            'Cópias distribuídas entre zonas na região. Nenhuma secundária geográfica configurada.',
          explanation:
            'ZRS trata o domínio de falha pedido. Para falha regional, a decisão de arquitetura seria outra.',
        },
      ],
    ),
  ],
  4: [
    configurationLab(
      'Azure · Versões e ciclo de vida',
      'Contêiner de relatórios versionado. A política deve afetar somente um prefixo temporário.',
      [
        {
          id: 'az104-lab-blob-version',
          title: 'Objeto sobrescrito',
          symptom:
            'O arquivo atual tem conteúdo inválido. A versão de ontem foi confirmada como íntegra.',
          setting: 'Fonte do restore de teste',
          initial: 'versão atual',
          target: 'versão de ontem copiada para destino isolado',
          before: 'Hash divergente da cópia aprovada.',
          after: 'Hash do objeto isolado coincide com a versão aprovada.',
          explanation:
            'Identifique a versão antes de sobrescrever o original. Valide o conteúdo em caminho separado.',
        },
        {
          id: 'az104-lab-lifecycle',
          title: 'Expiração alcança arquivos de retenção longa',
          symptom:
            'O requisito de expirar dados após 30 dias vale somente para uploads temporários.',
          setting: 'Filtro da política de ciclo de vida',
          initial: 'todos os blobs do contêiner',
          target: 'prefixo upload/temporario/ no contêiner correto',
          before: 'A simulação inclui relatórios permanentes na regra.',
          after: 'Somente uploads temporários entram na seleção; relatórios permanecem.',
          explanation:
            'Valide o conjunto de objetos atingidos antes de aplicar expiração em dados reais.',
        },
      ],
    ),
  ],
  5: [
    configurationLab(
      'Azure · Implantação e computação',
      'Aplicação interna com Storage privado e máquinas que precisam permanecer distribuídas pelas zonas previstas.',
      [
        {
          id: 'az104-lab-whatif',
          title: 'Mudança de Bicep reabre possibilidade de acesso anônimo',
          symptom:
            'O requisito mantém contêineres privados e veta habilitar acesso anônimo por política da conta.',
          setting: 'Bicep · properties.allowBlobPublicAccess',
          initial: 'true',
          target: 'false',
          before:
            'what-if mostra que a conta passaria a permitir configuração de acesso público a blobs.',
          after: 'what-if preserva a restrição. Contêiner permanece privado.',
          explanation:
            'Ajuste o template antes do deploy. Este parâmetro trata acesso anônimo aos blobs, não conectividade de rede.',
        },
        {
          id: 'az104-lab-vmss',
          title: 'Conjunto de VMs concentrado em uma zona',
          symptom:
            'O serviço deve continuar durante a perda de uma zona. O tamanho de VM e a região oferecem suporte para zonas 1, 2 e 3.',
          setting: 'Implantação do novo VMSS',
          initial: 'zona 1',
          target: 'zonas 1, 2 e 3 com distribuição validada',
          before: 'A perda simulada da zona 1 retira todas as instâncias.',
          after: 'As instâncias nas zonas remanescentes continuam atendendo.',
          explanation:
            'Projete o VMSS com distribuição por zonas e teste a capacidade restante. Este cenário ajusta o novo deployment.',
        },
      ],
    ),
  ],
  6: [
    configurationLab(
      'Azure · Entrega de aplicações',
      'Uma revisão de Container Apps depende de um registro privado. Um App Service usa slots com bancos separados.',
      [
        {
          id: 'az104-lab-pull',
          title: 'Nova revisão falha ao baixar imagem',
          symptom:
            'A tag existe e o registry é alcançável. A identidade usada pela revisão não tem acesso de pull.',
          setting: 'Registro · permissão da identidade configurada para pull',
          initial: 'nenhuma função de pull',
          target: 'função de pull adequada ao modo do registro',
          before: 'Revisão falha antes de iniciar processo.',
          after: 'A imagem é baixada; a identidade não pode publicar imagens.',
          explanation:
            'Autorize a identidade usada no pull, conforme RBAC ou o modo de permissões por repositório.',
        },
        {
          id: 'az104-lab-slot',
          title: 'Swap ameaça trocar banco dos ambientes',
          symptom:
            'O teste de homologação está saudável. O banco de produção deve permanecer com o slot de produção.',
          setting: 'Connection string de ambiente',
          initial: 'configuração trocada pelo swap',
          target: 'configuração específica do slot',
          before: 'Prévia indica configuração trocada.',
          after: 'A versão é promovida e cada ambiente mantém sua conexão.',
          explanation:
            'Marque a configuração sensível a ambiente como fixa no slot e confira as dependências após o swap.',
        },
      ],
    ),
  ],
  7: [
    configurationLab(
      'Azure · Peering e rotas efetivas',
      'Spokes A e B usam um appliance de roteamento no hub; encaminhamento e retorno já estão preparados onde indicado.',
      [
        {
          id: 'az104-lab-udr',
          title: 'Spoke A não encaminha para B',
          symptom:
            'O appliance do hub está saudável e já tem caminho de retorno. Falta a rota específica da sub-rede de A.',
          setting: 'Tabela da sub-rede A · rota de B',
          initial: 'sem UDR para 10.50.0.0/16',
          target: '10.50.0.0/16 via appliance do hub',
          before: 'Próximo salto não aponta para o appliance.',
          after: 'Rota efetiva aponta para appliance. Teste bidirecional passa.',
          explanation: 'Peering separado de cada spoke com o hub não cria trânsito automático.',
        },
        {
          id: 'az104-lab-cidr',
          title: 'Peering de VNet nova não pode ser criado',
          symptom:
            'A VNet ainda não tem workloads. O intervalo inicialmente escolhido sobrepõe a rede que será conectada.',
          setting: 'CIDR da VNet nova',
          initial: '10.50.0.0/16, já em uso',
          target: '10.60.0.0/16, reservado no plano de IP',
          before: 'Matriz acusa sobreposição.',
          after: 'Espaços exclusivos; validação de endereçamento passa.',
          explanation:
            'Reserve CIDRs distintos, incluindo redes futuras e locais. O caso trata ajuste antes do provisionamento.',
        },
      ],
    ),
  ],
  8: [
    configurationLab(
      'Azure · Rede privada e regras efetivas',
      'Um aplicativo acessa Blob por endpoint privado. O frontend só deve aceitar HTTPS do CIDR corporativo.',
      [
        {
          id: 'az104-lab-dns',
          title: 'Blob resolve para endereço público',
          symptom:
            'O private endpoint está aprovado e o acesso público foi desativado. O cliente consulta o DNS fornecido pelo Azure.',
          setting: 'Zona privatelink.blob.core.windows.net',
          initial: 'registro privado existe; VNet cliente sem vínculo',
          target: 'registro mantido e VNet cliente vinculada',
          before: 'Conta resolve para IP público; operação bloqueada.',
          after: 'Nome resolve para o IP privado e o download autorizado funciona.',
          explanation:
            'Preserve registro e vínculo. A validação deve ocorrer a partir da rede que executa o aplicativo.',
        },
        {
          id: 'az104-lab-nsg',
          title: 'HTTPS bloqueado apesar de regra na NIC',
          symptom:
            'A NIC permite HTTPS de 10.20.0.0/16. A NSG da sub-rede bloqueia a mesma origem em prioridade superior à regra de permissão.',
          setting: 'NSG da sub-rede · precedência HTTPS',
          initial: 'Deny geral 100 precede Allow corporativo 200',
          target: 'Allow corporativo TCP/443 em 90 antes do Deny 100',
          before: 'IP Flow Verify: deny na sub-rede.',
          after: 'HTTPS corporativo permitido. TCP/22 e origens fora do CIDR continuam bloqueados.',
          explanation:
            'NSGs usam números menores primeiro. Mantenha origem, destino e porta específicos e verifique também a NIC.',
        },
      ],
    ),
  ],
  9: [
    configurationLab(
      'Azure · Load Balancer',
      'Dois pools independentes atendem aplicações TCP. Compare saúde e fluxo pelo frontend.',
      [
        {
          id: 'az104-lab-probe',
          title: 'Todos os backends estão unhealthy',
          symptom:
            'O serviço atende em 8443; a sonda consulta 8080. Regras permitem a sonda na porta correta.',
          setting: 'Porta da health probe',
          initial: '8080',
          target: '8443',
          before: 'Duas instâncias unhealthy.',
          after: 'Duas instâncias healthy; o frontend entrega a aplicação.',
          explanation:
            'A sonda deve testar um endpoint que de fato represente a saúde da instância.',
        },
        {
          id: 'az104-lab-lb-port',
          title: 'Backend saudável, cliente recebe erro',
          symptom:
            'A sonda passa em 8443. A regra TCP/443 do frontend leva tráfego para a porta errada no backend.',
          setting: 'Regra de balanceamento · porta backend',
          initial: '443',
          target: '8443',
          before: 'Sonda ok; conexão pelo frontend falha.',
          after: 'Sonda ok e conexão pelo frontend funciona.',
          explanation:
            'Sonda e fluxo encaminhado têm configuração própria. Um resultado saudável não valida a porta de backend da regra.',
        },
      ],
    ),
  ],
  10: [
    configurationLab(
      'Azure · Sinais e alertas',
      'VM de estudo e aplicativo publicam sinais para um workspace. O plantão deve receber somente notificações relevantes.',
      [
        {
          id: 'az104-lab-monitor',
          title: 'Métrica existe, mas o erro não aparece nos logs',
          symptom:
            'Azure Monitor exibe métricas. Após gerar erro controlado, a categoria de logs do recurso segue sem registros no workspace.',
          setting: 'Diagnostic settings',
          initial: 'categoria de aplicação não encaminhada',
          target: 'categoria de aplicação enviada ao workspace de estudo',
          before: 'Consulta no workspace não encontra o evento gerado.',
          after: 'Evento aparece para o recurso e intervalo esperados.',
          explanation:
            'A existência de métricas não prova coleta de logs. Siga categoria, destino e evento de teste.',
        },
        {
          id: 'az104-lab-alert',
          title: 'Alerta dispara, mas ninguém recebe',
          symptom:
            'A regra está ativa e registrou condição Fired. Não há janela de supressão nem destino configurado na regra.',
          setting: 'Regra de alerta · grupo de ações',
          initial: 'sem action group',
          target: 'action group Plantão de estudo',
          before: 'Alerta Fired, zero notificações encaminhadas.',
          after: 'Alerta Fired e notificação entregue ao destinatário de teste.',
          explanation:
            'A condição dispara o alerta; o grupo de ações define o que fazer. Confirme recepção no destino.',
        },
      ],
    ),
  ],
  11: [
    configurationLab(
      'Azure · Recuperação e continuidade',
      'Ambiente isolado para restauração e teste de failover. A produção permanece independente da bancada.',
      [
        {
          id: 'az104-lab-restore',
          title: 'Ponto recente contém dados corrompidos',
          symptom:
            'Corrupção começou às 14h. Há dois pontos de recuperação, 12h e 16h. A perda máxima aceita é de duas horas.',
          setting: 'Ponto de recuperação usado no teste',
          initial: '16h',
          target: '12h, restaurado em destino isolado',
          before: 'Conteúdo de teste ainda está corrompido.',
          after: 'Dados íntegros; simulação demonstra perda de duas horas.',
          explanation:
            'Escolha o ponto íntegro que satisfaz a perda tolerada. Meça o tempo de retorno separadamente.',
        },
        {
          id: 'az104-lab-failover',
          title: 'Ambiente de teste compartilha DNS de produção',
          symptom:
            'O plano precisa provar failover sem que clientes reais recebam tráfego de instâncias de teste.',
          setting: 'Rede do test failover',
          initial: 'rede ligada ao DNS e tráfego de produção',
          target: 'rede isolada com resolução de teste',
          before: 'A topologia permite colisão de nomes e tráfego.',
          after:
            'Validação do aplicativo ocorre com clientes de teste, sem alterar tráfego de produção.',
          explanation:
            'Confirme dependências e nomes em uma rede isolada. Test failover valida procedimento e dependências sob condições controladas.',
        },
      ],
    ),
  ],
  12: [
    configurationLab(
      'Azure · Projeto integrado',
      'Aplicação privada tem ambiente de produção e homologação, endpoint privado de Blob e alertas de saúde.',
      [
        {
          id: 'az104-lab-capstone-access',
          title: 'Após publicar, somente produção perde acesso a Blob',
          symptom:
            'Os slots usam identidades diferentes. Em produção, o FQDN resolve para IP privado e a identidade obtém token. GET do Blob responde 403.',
          setting: 'Escopo de leitura para identidade do slot de produção',
          initial: 'habilitado somente para homologação',
          target: 'Storage Blob Data Reader para produção no contêiner necessário',
          before: 'Produção: 403. Homologação: 200.',
          after: 'Produção: GET 200 e PUT negado. Acesso de homologação segue igual.',
          explanation:
            'O token comprova autenticação. A autorização de dados precisa abranger identidade e escopo corretos.',
        },
        {
          id: 'az104-lab-capstone-health',
          title: 'Canário falha sem alerta',
          symptom:
            'Os logs mostram falhas da consulta periódica do ambiente canário. A regra avalia sinais só do slot principal.',
          setting: 'Escopo operacional do alerta canário',
          initial: 'somente slot de produção',
          target: 'regra dedicada ao canário com limiar e plantão definidos',
          before: 'Falha canário nos logs; nenhum alerta correspondente.',
          after: 'Falha canário gera alerta próprio. Produção mantém a regra anterior.',
          explanation:
            'Siga sinal, escopo e destino. Um recurso monitorado não cobre automaticamente outra origem de telemetria.',
        },
      ],
    ),
  ],
};

export const az104LabsForWeek = (week: number) => labs[week] ?? [];
export const az104LabIds = new Set(
  Object.values(labs).flatMap((group) =>
    group.flatMap((lab) => lab.cases.map((scenario) => scenario.id)),
  ),
);
