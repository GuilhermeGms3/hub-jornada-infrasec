import type { LearningStore } from '../app/useLearning';
import type { BuildLabDefinition, BuildMode } from './build-lab-model';
import { LabEvidenceImport } from './LabEvidenceImport';
import { azureChecks } from './azure-real-evidence';
import {
  packetChecks,
  packetCommands,
  packetDevices,
  packetLabKind,
} from './packet-tracer-evidence';
import { realLabCriteria, realLabId } from './real-lab-catalog';
import { CcnaLocalTopology } from './CcnaLocalTopology';

const packetSetup: Record<string, string[]> = {
  edge: [
    'Coloque dois PCs, um switch 2960 e um roteador 2911. Use cabo automático nas três ligações. Abra a aba Desktop → IP Configuration nos PCs e configure os valores do enunciado.',
    'Configure e habilite Gi0/0 de R1. Faça ping de PC-A para PC-B e para o gateway. Em Simulation, filtre ARP e ICMP e avance evento a evento. No switch, observe show mac address-table dynamic.',
  ],
  packet: [
    'Ligue cada PC à interface indicada do 2911 com cabo automático. Configure IP, máscara e gateway em Desktop → IP Configuration. Habilite as duas interfaces de R1.',
    'Faça ping primeiro para o gateway local e depois para o PC remoto. Em Simulation, compare o IP de destino e o MAC de destino antes e depois de R1. Faça o teste inverso e confira as redes conectadas em show ip route.',
  ],
  vlsm: [
    'Anote tamanho, rede, primeiro e último host e broadcast de cada bloco. Ligue cada PC à interface indicada do 2911 com cabo automático. Configure os PCs no menu Desktop → IP Configuration com a máscara de sua própria LAN.',
    'Depois de configurar R1, confira show ip route. Teste o gateway local em cada PC e depois o ping entre os PCs. Compare as máscaras configuradas com os intervalos que você calculou.',
  ],
  dhcp: [
    'Projeto novo. Coloque um roteador 2911, um switch 2960 e um PC. Ligue Gi0/0 do roteador ao switch, e o PC a outra porta do switch. Use a opção de cabo automático.',
    'Configure R1. No PC, abra Desktop → IP Configuration e selecione DHCP. Confira faixa, máscara, gateway e DNS. No CLI de R1, use show ip dhcp binding; no PC, execute ping para o gateway.',
  ],
  vlan: [
    'Coloque dois switches 3560 e um PC. Ligue o PC à Fa0/10 de SW1 e interligue Gi0/1 dos switches. Use a opção de cabo automático.',
    'Configure os switches. Em Desktop → IP Configuration, use o IP e o gateway do enunciado e máscara 255.255.255.0. Aguarde o link verde e teste ping ao gateway. Confira show interfaces trunk e show vlan brief.',
  ],
  static: [
    'Coloque dois 2911 e um PC em cada lado. Ligue cada PC à Gi0/0 do seu roteador e conecte Gi0/1 com Gi0/1 usando cabo automático.',
    'Configure os roteadores. Configure os IPs /24 e gateways dos PCs pelo menu Desktop. Faça ping primeiro ao gateway local e depois ao PC remoto, nos dois sentidos. Consulte show ip route para localizar as rotas S.',
  ],
  ospf: [
    'Coloque dois 2911 e um PC em cada lado. Ligue cada PC à Gi0/0 do seu roteador e conecte Gi0/1 com Gi0/1 usando cabo automático.',
    'Configure as interfaces, o OSPF e os PCs. Em cada roteador, verifique show ip ospf neighbor e show ip route. Aguarde a adjacência e teste ping entre os PCs nos dois sentidos.',
  ],
  pat: [
    'Coloque um 2911, um switch para dois PCs e um Server-PT no outro lado. Ligue Gi0/0 ao switch e Gi0/1 ao Server-PT usando cabo automático.',
    'Antes do PAT: em Gi0/0, configure .1/24 na LAN do enunciado. Em Gi0/1, use 203.0.113.2/24. Use no shutdown nas duas. Nos PCs configure .10 e .11 da LAN, máscara /24 e gateway .1. No Server-PT, use 203.0.113.20/24 e gateway 203.0.113.2.',
    'Depois do PAT, faça ping dos dois PCs ao servidor e confira show ip nat translations logo após gerar tráfego. A exportação comprova configuração de PAT; verifique as traduções em execução pelo CLI.',
  ],
  acl: [
    'Coloque um 2911, um switch, dois PCs e um Server-PT. Ligue Gi0/0 ao switch e Gi0/1 ao servidor.',
    'Na Gi0/0, use endereço .33 da LAN do enunciado com máscara 255.255.255.240. Configure PCs .34 e .35/28, gateway .33. Na Gi0/1, use 203.0.113.1/24. Configure o Server-PT com o IP do enunciado, máscara /24 e gateway 203.0.113.1. Habilite as interfaces e os serviços HTTP e HTTPS do servidor.',
    'Antes da ACL, confirme os serviços. Depois, no navegador do PC, teste https:// e http:// no endereço do servidor. TCP/443 deve passar e TCP/80 deve falhar. Confira também a ordem de show access-lists. A exportação comprova a política configurada.',
  ],
};

const azureSteps: Record<string, string[]> = {
  rbac: [
    'Abra Microsoft Entra ID → Grupos → Novo grupo. Escolha Segurança, use o nome do enunciado e adicione diretamente um usuário de teste existente com alias ana ou bia conforme o modo.',
    'No grupo rg-dados, use uma conta Storage de laboratório com o contêiner privado do enunciado. Abra IAM no contêiner e atribua Storage Blob Data Reader ao novo grupo. Use os IDs de objeto do grupo e do usuário no coletor. Teste a leitura como membro após a propagação.',
  ],
  storage: [
    'Crie o grupo rg-dados na assinatura de teste. Em Contas de armazenamento → Criar, escolha StorageV2, ZRS e um nome disponível globalmente. Em Configuração, desabilite a permissão de acesso anônimo a blobs.',
    'Em Contêineres, crie arquivos como privado. Em Proteção de dados, habilite versionamento e exclusão temporária de blobs com a retenção pedida. Sobrescreva e exclua um blob descartável para inspecionar a recuperação pelas versões e pelos itens excluídos.',
  ],
  vm: [
    'Crie rg-compute, vnet-lab e a sub-rede apps. Em Máquinas virtuais → Criar, escolha Ubuntu Server 24.04 LTS da Canonical, SKU, zona e nome do enunciado. Escolha autenticação por chave SSH e guarde a chave no seu computador.',
    'Em Discos, adicione um disco de dados de 64 GiB. Em Rede, selecione vnet-lab/apps e escolha Nenhum em IP público. Revise custo estimado e valide as opções antes de criar.',
  ],
  network: [
    'Crie rg-app. Em Redes virtuais → Criar, defina vnet-app e os prefixos do enunciado. Crie apps; substitua a sub-rede padrão se ela conflitar com o espaço pretendido.',
    'Crie nsg-app. Em Regras de segurança de entrada, crie as duas regras pedidas. Use porta de origem *, destino Any e porta de destino 443. Em Sub-redes, associe a NSG à vnet-app/apps. O coletor confere essa configuração. Para validar tráfego, use clientes e serviço de teste nas redes autorizadas.',
  ],
  monitor: [
    'Em rg-ops, crie law-operacao em Workspaces do Log Analytics. Prepare nsg-app e a VM pedida do seu ambiente de teste. Na NSG, abra Configurações de diagnóstico e encaminhe NetworkSecurityGroupEvent ao workspace.',
    'Em Azure Monitor → Alertas → Grupos de ações, crie ag-plantao. Use o endereço fictício somente para verificar a configuração, sem teste de entrega real a esse endereço. Para receber alerta real, configure um grupo separado com seu endereço de teste.',
    'Crie alerta-cpu sobre a VM. Escolha Percentage CPU, agregação Average, limiar estático Greater than e janela em minutos do enunciado. Associe o grupo de ações e habilite a regra.',
  ],
};

export function RealBuildPractice({
  lab,
  mode,
  store,
}: {
  lab: BuildLabDefinition;
  mode: BuildMode;
  store: LearningStore;
}) {
  const id = realLabId(lab.id);
  const packet = lab.id.startsWith('ccna-');
  const kind = packet ? packetLabKind(lab) : lab.id.replace('az104-build-', '');
  const steps = packet ? packetSetup[kind] : azureSteps[kind];
  const parameters =
    kind === 'rbac'
      ? ' -StorageAccount NOME -GroupObjectId GUID_DO_GRUPO -MemberObjectId GUID_DO_USUARIO'
      : kind === 'storage'
        ? ' -StorageAccount NOME'
        : '';
  const fields = packet
    ? packetDevices(lab).map((device) => ({
        label: `${device} · Running Config exportada`,
        extension: '.cfg' as const,
        alternateExtension: '.txt' as const,
      }))
    : [{ label: 'JSON do coletor Azure', extension: '.json' as const }];
  return (
    <details className="available-unit">
      <summary>Montar no {packet ? 'Packet Tracer' : 'Azure'} e importar evidências</summary>
      <p>{lab.scenario(mode).topology}</p>
      {mode === 'guided' && (
        <ol>
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      )}
      {packet ? (
        <>
          {mode === 'guided' && <CcnaLocalTopology kind={kind} />}
          {mode === 'guided' &&
            packetCommands(lab, mode).map(({ device, text }) => (
              <details key={device}>
                <summary>Comandos de {device}</summary>
                <pre>{text}</pre>
              </details>
            ))}
          <p>
            Salve o .pkt para retomar a topologia. Em cada equipamento, abra Config → Global →
            Settings → Running Config → Export. Selecione no Hub o arquivo gerado pelo simulador,
            seja .txt ou .cfg, com o hostname indicado.
          </p>
          <p>
            A configuração exportada comprova os comandos. Ping, concessão de um PC, vizinhança
            ativa e tráfego precisam ser observados no Packet Tracer.
          </p>
        </>
      ) : (
        <>
          <p>
            Use uma assinatura exclusiva de estudo. Confira estimativa de custo, permissões e nomes
            dos recursos. Depois dos testes, revise quais recursos de laboratório podem ser
            removidos no Portal.
          </p>
          <p>
            Na raiz do repositório, em PowerShell com Azure CLI autenticado, execute a coleta.
            Substitua os marcadores pelos dados do seu laboratório. O comando consulta a assinatura
            ativa e grava apenas dados de configuração.
          </p>
          <pre>{`az login\naz account show --query id -o tsv\n./labs/az104/Collect-Az104Evidence.ps1 -Lab ${kind} -Mode ${mode} -Subscription GUID_DA_ASSINATURA${parameters}`}</pre>
          <p>
            A checagem reflete a configuração coletada. Valide conectividade, entrega de alertas e
            recuperação separadamente no ambiente de teste.
          </p>
        </>
      )}
      <LabEvidenceImport
        key={mode}
        id={id}
        store={store}
        fields={fields}
        criteria={realLabCriteria(id).map(({ label }) => ({ text: label, pass: false }))}
        correct={(files) =>
          packet ? packetChecks(lab, files, mode) : azureChecks(lab, files[0], mode)
        }
      />
    </details>
  );
}
