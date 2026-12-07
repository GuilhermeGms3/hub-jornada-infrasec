import { configurationLab } from './configuration-lab';

export const networkProtectionLabs = {
  5: [
    configurationLab(
      'Bancada de proteções Rapid PVST+',
      'Quatro enlaces independentes no campus. Valide a porta de borda, a posição do root e a continuidade dos uplinks.',
      [
        {
          id: 'stp-edge',
          title: 'Estação demora a obter endereço',
          symptom:
            'A estação em Gi1/0/10 inicia o DHCP antes que a porta dedicada a um único host encaminhe quadros.',
          setting: 'Gi1/0/10 · PortFast',
          initial: 'desabilitado',
          target: 'spanning-tree portfast',
          cliContext: 'SW(config-if)# · Gi1/0/10',
          before: 'A porta atravessa os estados da árvore antes de encaminhar.',
          after: 'A porta de borda entra em forwarding e o cliente obtém endereço.',
          explanation:
            'Use PortFast na porta da estação. Aplique a política de borda somente após confirmar que não há um enlace entre switches.',
        },
        {
          id: 'stp-bpdu',
          title: 'Porta de parede recebe BPDU',
          symptom:
            'Gi1/0/11 é uma porta de borda. O requisito é isolá-la se o equipamento conectado participar do STP.',
          setting: 'Gi1/0/11 · BPDU Guard',
          initial: 'desabilitado',
          target: 'spanning-tree bpduguard enable',
          cliContext: 'SW(config-if)# · Gi1/0/11',
          before: 'Gi1/0/11 permanece operacional com a BPDU recebida.',
          after: 'Receber BPDU deixa Gi1/0/11 err-disabled. Outras portas continuam operacionais.',
          explanation:
            'BPDU Guard protege o contrato de porta de borda. Após remover a causa, recupere a porta conforme a política local.',
        },
        {
          id: 'stp-root-guard',
          title: 'Root muda para o switch de acesso',
          symptom:
            'O uplink principal está íntegro, mas o downlink Gi1/0/24 anuncia uma BPDU superior e toma a eleição.',
          setting: 'Gi1/0/24 · Root Guard',
          initial: 'desabilitado',
          target: 'spanning-tree guard root',
          cliContext: 'SW(config-if)# · Gi1/0/24',
          before: 'Root da VLAN 20 passa a ser o switch de acesso.',
          after:
            'Gi1/0/24 fica root-inconsistent enquanto recebe BPDUs superiores. Root previsto é preservado.',
          explanation:
            'Root Guard protege o downlink onde nunca se espera um caminho melhor para a raiz. Quando as BPDUs superiores cessam, o STP pode recuperar a porta.',
        },
        {
          id: 'stp-loop-guard',
          title: 'Uplink alternativo perde BPDUs',
          symptom:
            'Gi1/0/48 continua fisicamente up, mas deixa de receber BPDUs do vizinho em um sentido.',
          setting: 'Gi1/0/48 · Loop Guard',
          initial: 'desabilitado',
          target: 'spanning-tree guard loop',
          cliContext: 'SW(config-if)# · Gi1/0/48',
          before: 'A perda de BPDUs pode permitir uma transição indevida ao encaminhamento.',
          after: 'Gi1/0/48 fica loop-inconsistent. Com BPDUs de volta, volta a participar do STP.',
          explanation:
            'Loop Guard protege portas que esperam BPDUs. Root Guard reage a BPDUs superiores; aqui o sintoma é a ausência delas.',
        },
      ],
    ),
  ],
  8: [
    configurationLab(
      'Bancada de segurança de camada 2',
      'Switch de acesso com VLAN 20, uplink Gi1/0/48 e portas de usuário. Compare tráfego legítimo e eventos fora da política.',
      [
        {
          id: 'l2-dhcp-snooping',
          title: 'Ofertas DHCP aceitas na porta de usuário',
          symptom:
            'O servidor aprovado chega pelo uplink confiável. A VLAN 20 ainda aceita ofertas recebidas em portas de usuário.',
          setting: 'VLAN 20 · DHCP snooping',
          initial: 'habilitado globalmente, VLAN 20 fora do escopo',
          target: 'ip dhcp snooping vlan 20',
          cliContext: 'SW(config)#',
          before: 'Oferta recebida na porta de usuário não é filtrada pelo snooping.',
          after:
            'Oferta da porta de usuário descartada. O cliente mantém concessão pelo uplink confiável e gera binding.',
          explanation:
            'O snooping precisa estar ativo globalmente e na VLAN. Preserve somente o caminho aprovado como confiável.',
        },
        {
          id: 'l2-dai',
          title: 'Mapeamento ARP diverge do binding',
          symptom:
            'A tabela de DHCP snooping está populada, mas o switch aceita um anúncio ARP cujo IP e MAC divergem dela.',
          setting: 'VLAN 20 · inspeção ARP',
          initial: 'desabilitada',
          target: 'ip arp inspection vlan 20',
          cliContext: 'SW(config)#',
          before: 'ARP divergente aceito na porta de acesso.',
          after: 'ARP divergente descartado. O cliente com binding válido ainda alcança o gateway.',
          explanation:
            'DAI valida ARP em portas não confiáveis. Este caso usa clientes DHCP; dispositivos estáticos exigem política compatível, como uma ACL ARP.',
        },
        {
          id: 'l2-storm',
          title: 'Rajadas de broadcast afetam a VLAN',
          symptom:
            'Na porta Gi1/0/12, broadcast ocupa 25% do enlace no pico; o orçamento local para esse tráfego é 5%.',
          setting: 'Gi1/0/12 · limite de broadcast',
          initial: 'sem limite',
          target: 'storm-control broadcast level 5.00',
          before: 'Rajada de broadcast encaminhada sem limite de storm control.',
          after: 'O excesso é suprimido; teste unicast normal continua funcional.',
          explanation:
            'Storm control limita uma classe de tráfego na porta. O limiar é da bancada e deve ser dimensionado pela linha de base de cada rede.',
        },
        {
          id: 'l2-ra-guard',
          title: 'Cliente aprende gateway IPv6 imprevisto',
          symptom:
            'Um anúncio RA vem da porta de usuário Gi1/0/13. Somente o uplink do roteador autorizado deve originar anúncios.',
          setting: 'Gi1/0/13 · política RA Guard',
          initial: 'nenhuma aplicada',
          target: 'ipv6 nd raguard attach-policy HOST',
          cliContext: 'SW(config-if)# · Gi1/0/13',
          before: 'RA da porta de usuário é encaminhado.',
          after:
            'RA da porta de usuário descartado; o RA do roteador autorizado continua chegando.',
          explanation:
            'A política HOST da bancada já tem device-role host. Aplique-a no acesso; preserve o caminho dos anúncios autorizados.',
        },
        {
          id: 'l2-port-security',
          title: 'Porta de estação aprende vários MACs',
          symptom:
            'Gi1/0/14 tem port security ativo e modo restrict, mas seu máximo atual é oito. A política permite um único MAC.',
          setting: 'Gi1/0/14 · máximo de MACs',
          initial: '8',
          target: 'switchport port-security maximum 1',
          cliContext: 'SW(config-if)# · Gi1/0/14',
          before: 'Segundo MAC admitido pela política atual.',
          after: 'O segundo MAC é descartado e contabiliza violação; o primeiro segue funcionando.',
          explanation:
            'O máximo limita MACs seguros; o modo restrict controla o efeito da violação. Confirme os MACs aprendidos antes de alterar uma porta existente.',
        },
      ],
    ),
    configurationLab(
      'Bancada de ACL padrão, numerada e nomeada',
      'R1 separa uma rede de suporte, uma VLAN de usuários e uma zona de aplicações. Em cada política valide tráfego permitido e bloqueado.',
      [
        {
          id: 'acl-numbered-standard',
          title: 'ACL padrão também bloqueia o suporte',
          symptom:
            'A ACL 10 sai para uma zona onde só o suporte 192.0.2.32/28 deve entrar. A estação .46 falha.',
          setting: 'ACL 10 · origem permitida',
          initial: 'access-list 10 permit 192.0.2.32 0.0.0.7',
          target: 'access-list 10 permit 192.0.2.32 0.0.0.15',
          before: 'O intervalo atual cobre .32–.39. O log confirma que .46 fica de fora.',
          after: 'A origem observada .46 passa. Uma origem .50 permanece bloqueada.',
          explanation:
            'Uma ACL padrão compara apenas origem. Leia o contador e o endereço efetivamente visto; uma wildcard de /28 cobre 16 endereços. Substitua a entrada antiga em bancada.',
        },
        {
          id: 'acl-named-standard',
          title: 'Política padrão nomeada no ponto errado',
          symptom:
            'A ACL SUPORTE permite a origem de TI. Aplicada na entrada compartilhada, bloqueia usuários que só deveriam ser barrados ao acessar a zona de gestão.',
          setting: 'ACL SUPORTE · aplicação',
          initial: 'in na interface compartilhada',
          target: 'out na interface da zona de gestão',
          before: 'Usuários perdem acesso também ao aplicativo fora da gestão.',
          after: 'Usuários acessam o aplicativo; somente o suporte alcança a zona de gestão.',
          explanation:
            'Como a ACL padrão não testa destino, restrinja seu alcance aplicando-a onde o tráfego já está separado pelo destino.',
        },
        {
          id: 'acl-numbered-extended',
          title: 'ACL numerada libera a porta de serviço errada',
          symptom:
            'A ACL 110 permite TCP para o servidor 198.51.100.20. A política permite só HTTPS, mas o servidor recebe HTTP.',
          setting: 'ACL 110 · ACE TCP para 198.51.100.20',
          initial: 'permit tcp 192.0.2.0 0.0.0.255 host 198.51.100.20 eq 80',
          target: 'permit tcp 192.0.2.0 0.0.0.255 host 198.51.100.20 eq 443',
          before: 'TCP/80 passa; TCP/443 encontra a negação implícita.',
          after: 'TCP/443 da VLAN passa; TCP/80 e origens externas permanecem bloqueados.',
          explanation:
            'A ACL estendida compara protocolo, origem, destino e porta. Substitua a ACE e confira os testes de ambos os lados da política.',
        },
      ],
    ),
  ],
};
