# Project Memory

## CCNA e Anki

- O servidor local agora importa os .apkg da semana via Anki-Connect, confere os arquivos pelo SHA-256 do inventário e pula baralhos com a quantidade esperada. A consulta usa a coleção ativa e conta cartões respondidos pelo menos uma vez, pelo ID do baralho correspondente ao nome original. O importador aceita somente a origem loopback do Hub; os cartões autorais em .tsv mantêm a importação manual.
- Nesta rodada passaram 177 Vitest, quatro Playwright direcionados, dois testes da ponte, lint e ambos os builds. Em coleção temporária com o motor real do Anki atrás de um adaptador de teste do protocolo, a Semana 2 importou quatro pacotes, a repetição pulou todos e uma resposta apareceu na contagem. O complemento no Anki Desktop do usuário ainda não foi testado.
- As semanas 1–11 catalogam os 71 nomes .apkg do acervo local por assunto. A seção Revisão com Anki indica a pasta de importação e exporta 16 cartões autorais PT-BR em .tsv nas semanas 1–2. O Anki gerencia a revisão dos cartões e o Hub guarda seu próprio progresso.
- Verificação: 530 arquivos presentes com os tamanhos inventariados. O motor do Anki importou os 71 pacotes originais (2.157 cartões) e os dois TSV autorais (16 cartões) em coleções temporárias. Passaram 177 testes unitários, 15 Playwright, lint e ambos os builds.

## CCNA do zero e acervo local

- Semanas 1 e 2 agora têm três aulas próprias em português (primeira LAN, Ethernet/ARP e VLSM) e três bancadas (LAN inicial, duas LANs e /27+/28). As evidências de Running Config usam o mesmo armazenamento das bancadas externas.
- O navegador confere nome, tamanho e SHA-256 dos três .pkt complementares escolhidos pelo aluno. A integração não distribui cópias do acervo. A topologia avaliada tem parâmetros próprios do Hub.
- Simulado de fundamentos com 10 questões e 10 variantes autorais, sem dumps. Campo opcional `ccnaPractice.foundationLast`; fila por modalidade e histórico legado preservado.
- Verificação: 177 testes Vitest, 149 Playwright da raiz, 85 da suíte React na primeira execução e o teste restante aprovado após atualizar uma mensagem antiga no teste. Os três .pkt reais passaram na conferência pelo Chromium. As novas correções foram testadas com configurações de referência; falta executar os três cenários no simulador.

## Evidências dos onze labs externos

- DHCP em Packet Tracer 9.0.0 validado com 2911, 2960 e PC: concessão 192.0.2.21/24, gateway 192.0.2.1 e DNS 203.0.113.53. Running Config exportada diretamente e aprovada em 3/3 critérios no Hub, persistindo após recarga. O diálogo desta versão anexa .txt mesmo se o nome terminar em .cfg; o seletor agora aceita ambas as extensões nos labs externos CCNA.

- As 11 bancadas de configuração incluem roteiro guiado externo e importação local. Packet Tracer usa Running Config .cfg por equipamento; .pkt é para retomada no simulador. Azure usa o coletor PowerShell em labs/az104 e JSON versão 1.
- A correção salva critérios de configuração no backup existente; arquivos brutos e identificadores da assinatura não são gravados no Hub. Estado operacional é observado na bancada.
- Validação: 176 Vitest, 84 testes de navegador, lint e builds; coletor de rede validado com respostas controladas e rejeição de outra assinatura ativa. Packet Tracer instalado abriu no login Cisco; Azure CLI e assinatura autenticada indisponíveis. Execução com fontes reais pendente.

## Bancadas de configuração do zero

- CCNA (semanas 2/3/4/6/7/8) e AZ-104 (1/4/5/8/10) têm 11 bancadas novas.
- Cada cenário começa vazio, com exemplos recolhidos no modo guiado e parâmetros diferentes no desafio. Campos IOS usam blocos por contexto e preservam ordem quando necessária; AZ-104 usa valores e vínculos por recurso. As verificações usam dependências do cenário. Não há emulação IOS ou provisionamento em nuvem.
- Conclusão por modo no campo opcional buildLabsSolved do mesmo backup, com IDs validados. Rascunhos da configuração são temporários.
- Validação: 172 Vitest, 82 Playwright do frontend, 2 da entrada raiz, lint, Prettier e ambos os builds.

## CCNA proteção, simulado variado e trilha AZ-104

- CCNA semanas 5/8: 12 cenários novos de Rapid PVST+, controles L2 e ACL. O desafio suprime as dicas; oito cenários validam a forma completa de um comando dentro da simulação. Aulas aparecem antes das bancadas.
- CCNA: banco com 50 itens e respectivas variantes. Sorteio 5/5/4/4/2, múltipla seleção por domínio, conjunto completo para acerto e prioridade para itens ausentes na última tentativa. Tentativas anteriores permanecem válidas.
- AZ-104: 12 semanas, 19 aulas, 24 cenários, 10 casos formativos e revisão pelo último erro por aula. Conclusão de bancada no campo opcional az104Solved. Receitas complementares Azure CLI/Bicep no Hub; operações reais dependem da assinatura do aluno.
- Validação: 169 Vitest, 80 cenários Playwright do frontend verificados e 2 da entrada raiz. O teste de subdiretório que colidiu na porta 4184 em modo totalmente paralelo passou em modo serial. Lint, typecheck, formatação dos arquivos tocados e ambos os builds passaram.

## EtherChannel, FHRP, NAT e ACL na CCNA
- Semanas 5–8: onze cenários simulados adicionais. Semana 6 oferece OSPF e HSRP/VRRP. Mesma correção por evidências antes/depois e registro de conclusão.
- Banco de 28 questões e suas 28 variantes. Cada simulado mantém 20 itens (5/5/4/4/2) e alterna um item novo para cada um dos quatro objetivos. O resultado salva os IDs apresentados. Backups de 20 itens sem itemIds continuam válidos e mantêm suas notas e pendências.

## Prática e revisão CCNA por objetivo
- Semanas 2/3/4/6: dez cenários de DHCP, rotas IPv4/IPv6, VLAN/trunk/SVI e OSPFv2/v3. Modelo local de diagnóstico, configuração e reteste. A resolução fica no progresso e no backup.
- Semana 12: simulado autoral de 20 itens com pesos 5/5/4/4/2 e revisão com 20 itens de transferência. Erros e brancos alimentam a fila. Acerto na variante retira a pendência. Último resultado, fila e cenários resolvidos ficam no campo opcional ccnaPractice.

## Importação de evidências KCNA e CCNA
- KCNA gera JSON antes/depois em %TEMP%. CCNA semanas 2/3/5/6 aceita TXT de CLI para /28, rotas estáticas, Rapid PVST+ e OSPFv2. Apenas a última correção por lab fica no envelope/backup, com campo opcional e validação por ID, versão e critérios. Arquivos não persistidos.
- As duas duplas de JSON reais do kind passaram na importação, recarga e restauração em outro contexto de navegador. A CLI CCNA foi testada com saídas de referência, sem equipamento ou Packet Tracer neste lote.

## KCNA com cluster local
- Semanas 4 e 5 incluem roteiro kind/kubectl e correção de listas JSON antes/depois. Manifests em labs/kcna-kind. Teste real em kind 0.30/Kubernetes 1.34: reposição após perda de worker e tráfego HTTP após correção do selector. Ambas as evidências reais passaram no Hub. Cluster de bancada ativo e workloads resetados.

## Piloto Kubernetes Visual na KCNA
- Semanas 4 e 5: falha de nó com engine/nodefail MIT adaptados a ES modules do commit d48889e e bancada autoral de Service/EndpointSlices com atribuição CC BY. Correções persistem no histórico existente e a simulação é temporária. Avaliação e escopo em docs/quality/KUBERNETES_VISUAL_EVALUATION.md.


## Bancadas de acesso e avaliação Kubernetes Visual — 2026-12-01
- Semanas CCNA 8/9: quatro casos AAA e cinco wireless no navegador, com evidências, diagnóstico, alterações de configuração e verificações invalidadas após mudanças. Estado temporário.
- Avaliação Kubernetes Visual em docs/quality/KUBERNETES_VISUAL_EVALUATION.md. Proposta piloto KCNA; nenhuma importação.


## CCNA práticas avançadas — 2026-11-16
- Cinco aulas novas (71 totais), semanas 3/6/8/9/10: IPv6, OSPFv3, wireless, AAA e Ansible. Mesmo estado/backup e identidade visual.
- labs/ccna-advanced: FRR 10.3.1 Docker, verificador saudável/falha/recuperação e Ansible core 2.19.4 de coleta/assert. Execução real passou Full, rota /128 e ping bidirecional; Ansible falhou como esperado durante falha de área e passou após recuperação. Serviços encerrados. LF obrigatório nos arquivos Linux.
- Validação do Hub:159 Vitest,48 E2E frontend, typecheck/lint/Prettier/builds/compose config.
- Wireless/AAA IOS/hardware não executados. Revisão humana/calibração pendentes: docs/quality/CCNA_REVIEW_PROTOCOL.md. Relatório: docs/quality/CCNA_ADVANCED_LABS.md.


## CCNA intensivo e monitoramento — 2026-11-16
- Branch codex/ccna-intensive-monitoring. Seis aulas novas (66 totais), treino /24–/30, receitas IOS, Jeremy por semana e ensaio curto 20 itens reaproveitados, sem equivalência à prova.
- Cópia MIT de Brendo Nery 05706cf4 em projetos/monitoramento-sala-servidores; painel interno simulado e execução real independente. Não iniciar automaticamente; docker.sock/HTTP exigem bancada isolada.
- Validação: 159 Vitest, 44 E2E frontend, 149 raiz; builds/typecheck/lint/compose config passaram. Stack/hardware não executados.
- Sem nova persistência ou prontidão automática. Referência e limitações: docs/quality/CCNA_INTENSIVE_MONITORING.md.


## Certificações — 2026-11-02
- Branch `codex/infrasec-certificacoes-ccna2-fortinet`, base `ca95500`. Pedido em `docs/requirements/CERTIFICATION_RESTORE_REQUEST.md`.
- 16 roteiros nativos de 12 semanas (192 no total): CCNA v2.0, NSE1–7, AWS CLF-C02, AZ900, SC900/200/300, Security+, Linux Essentials e KCNA. Sem redesign; 29 responsabilidades/seis grupos preservados.
- 60 aulas-base compartilhadas, 60 exemplos e 60 casos de compreensão com 180 explicações. Não são 16 cursos completos. Toda semana explicita aprofundamento faltante. NSE5 SD-WAN Core, NSE6 FortiManager, NSE7 Secure Networking Architect; outras especializações não cobertas automaticamente.
- Reuso editorial de VLSM/VLAN/rotas/OSPF/ACL, IAM/VPC/RBAC/NSG, triagem SOC e terminal Linux do Hub. Corrigido VM Contributor como suposto mínimo para reiniciar VM; não migradas rubricas por palavras ou logs sintéticos como prova real. Nenhum banco de terceiro publicado.
- `certifications/` com roteiros, player lazy e modelo finito de políticas; Options/Correction e demonstrações R01 reutilizados. Mesma chave/envelope/store; `certifications?` v1 com read, notes, route, attempts contextuais/versionadas comprehension. Backup antigo aceito; leitores antigos rejeitam extensão nova. Notas/texto/leitura não concedem aprovação.
- Gerador `scripts/build-certification-index.cjs` usa só dados locais confiáveis; índice validado nos testes. Notas até8192/semana, respostas até10mil, envelope5MiB. Sem backend, nova dependência ou execução remota.
- Fontes oficiais Cisco/Fortinet/Microsoft/AWS/LPI/CNCF consultadas. Security+ preserva base SY0-701 com transição a conferir: páginas CompTIA V7/V8 falharam no acesso; não foram inventadas datas ou cobertura V8.
- Validação:157 Vitest,41 E2E,149 raiz; format/lint/typecheck/builds. Oito capturas reais certifications-*. Aviso chunk~599kB(gzip187) e aulas137kB(gzip48), não suprimido. Relatório `docs/quality/CERTIFICATION_EXPANSION.md`.
- Próxima profundidade: laboratórios/unidades de subnetting/IPv6/OSPFv3/L2security CCNA, FortiOS por versão e trilhas especializadas; manter lacunas explícitas e avaliar com iniciantes/revisor humano. Não anunciar prontidão com casos finitos de compreensão.
- Os blocos abaixo são histórico.

## Expansão vigente — Semana 1 (2026-10-24)
- Branch `codex/infrasec-expansao-semana-1`, base `91538e2`. Pedido em `docs/requirements/PEDAGOGICAL_EXPANSION_REQUEST.md`.
- R02 configuração/DHCP, R03 troubleshooting e R04 runbooks implementadas: 12 lições, 12 exemplos, 51 itens autorais, três práticas guiadas e recuperação/revisão por objetivo. R04 editor/exportação de runbook autodeclarado.
- Sem redesign/dependência nova. `coursework/` compõe player e correção existentes; motor de outputs R01 reutilizado na R03. Função shuffle CCNA-1 adaptada com MIT integral/aviso público; nenhuma questão de terceiros publicada.
- Mesmo envelope/chave `infrasec-learn:v1`, `progress` R01 preservado e `coursework?` v1. Store único e histórico projetado em conjunto; modos distintos, versão, fonte, ajuda, runs congelados e eventos idempotentes. Backup completo substitui todas as unidades com confirmação; cópias antigas aceitas, leitores antigos não conhecem extensão.
- Semana1: sete missões com links internos e critérios locais explícitos. Mapa de dependências nativo; não bloqueia as explicações. Leitura/texto/checkbox não aprovam. Avaliações novas de quatro objetivos essenciais, consulta marca assistência. Agenda1/3/7 sem avanço antecipado.
- Auditoria reproduzível `scripts/audit-learning-assets.cjs`; números e licenças em `docs/content/ASSET_AUDIT.json` e `ASSET_REUSE.md`. CCNA628/625IDs,295explicaçõesvazias; CCNA1 143; Security145+12PBQ; AWS23arquivosdeprova; SC900365cartões; CCNA-Labs27pkt reais. Importação de bancos retida por direitos e revisão, sem apagar acervo.
- Validação: 140 Vitest, 28 E2E,149 raiz; format/lint/typecheck/builds. Capturas reais week1-*. Build avisa chunk~521kB(gzip162kB), não falha. Relatório `docs/quality/WEEK1_EXPANSION.md`; cobertura `docs/content/WEEK1_COVERAGE.md`.
- Limites: sem piloto com alunos/revisão humana independente, prova supervisionada, lab físico ou bancos certificados completos. Próximo lote: IPv4/subnetting/VLSM e revisão editorial de bancos. Nada de novo frontend.
- Os blocos abaixo são histórico.

## Direção vigente — frontend React principal (2026-10-24)
- Pedido: `docs/requirements/REACT_PLATFORM_REQUEST.md`. Reconstruir frontend, preservar/evoluir organização e reconstruir conteúdo. Substitui a direção de Hub antigo principal.
- Branch `codex/infrasec-react-plataforma`, base R01 `97fc7f4`, servidor/Docker reaplicado como `7d5f40c`. Integração Shadow DOM preservada em branch própria `codex/infrasec-integracao-hub`/`0284dda` e publicada.
- `apps/learn` é frontend principal. `index.html` encaminha com hash à build versionada `platform/index.html`; atualizar com `npm run build:platform`. Sem novas dependências/backend ou importação do frontend legado.
- Inventário prévio das 29 páginas em `docs/architecture/INFORMATION_INVENTORY.md`. Shell nativo com seis grupos; Hoje com registros reais; Redes/R01 disponíveis; plano12/84 como roteiro; áreas restantes com escopo/estado e links explícitos a recursos anteriores.
- R01 e schema/chave/backup preservados; único store global. Sair da avaliação para qualquer área marca consulta. Nenhuma fusão com notas fracas/N0–N3. Portas diferentes exigem exportar/importar.
- Validação: 109 Vitest, 19 E2E novo frontend, 147 testes anteriores, dois testes da entrada principal real; lint/typecheck/builds/formatação. Relatório e capturas reais em `docs/quality/REACT_PLATFORM.md`.
- Limites: ferramentas anteriores não migradas nativamente; semanas2–12 sem novas aulas completas; sem estudo com iniciantes, WCAG completa ou outros browsers. Prioridade seguinte é aprofundar conteúdo neste shell.
- Os blocos abaixo são histórico e não substituem a direção vigente.

## Implementação vigente — NET-R01 (2026-10-23)
- Branch `codex/infrasec-r01-implementacao`, criada sobre Fase 0/`fd4d5f5`; pedido posterior autoriza implementação e testes de todo o recorte R01 sem perguntar entre subetapas.
- Aplicação nova independente em `apps/learn/`, React 19.3.1, TypeScript 5.9.3, Vite 8.3.5, Node testado 22.20.0. Manifesto/lockfile próprios. Hub/ConcursoOS não foram modificados em runtime.
- Entregue: 11 lições originais PT-BR, 11 exemplos, 41 questões, diagramas SVG/HTML, demonstração de máscara/percurso, 9 cenários × 8 ações, ajuda, duas avaliações de 8 decisões, 6 recuperações, revisão de 8 itens e agenda 1/3/7 dias.
- Progresso exclusivo `infrasec-learn:v1`, schema 1/conteúdo 1.0; backup SHA-256 validado e confirmado, dados inválidos preservados, falhas/quota/conflitos indicados. Sem migração das 26 chaves antigas.
- Evidência por objetivo e famílias, sem palavras-chave, autodeclaração ou texto mínimo para aprovar. Consulta/ajuda torna avaliação assistida; repetição não aumenta diversidade nem limpa fragilidade sem observação nova.
- Execução: `cd apps/learn; npm ci; npm run dev`, URL `http://127.0.0.1:5174/`. Build e preview independentes; sem deploy externo.
- Validação: 105 testes Vitest (54 de conteúdo incluídos), 11 E2E Chromium, 147 testes do Hub, lint/typecheck/build, npm audit sem vulnerabilidades, 32 layouts adicionais sem overflow/erro de console. Capturas e detalhes em `docs/quality/IMPLEMENTATION_R01.md`.
- Limites: sem piloto com iniciantes ou revisão técnica humana independente; sem auditoria WCAG, outros browsers, terminal real, curso completo CCNA, sincronização ou prova supervisionada. Banco finito; agenda/estados são heurísticos explícitos.
- Próximo passo: testar aprendizagem com iniciantes e revisar R01 antes de expandir. As propostas/históricos abaixo não substituem o contrato atual em `apps/learn/src/domain/types.ts`.

## Direção vigente — reconstrução, Fase 0 (2026-10-23)
- Pedido atual: executar o macroprompt em outra branch. A instrução operacional final restringe esta primeira execução à auditoria/proposta, sem modificar código.
- Branch: `codex/infrasec-reconstrucao-fase-0`, base `master`/`29f670f`.
- Referência adicional inspecionada somente em leitura: `F:\DSF\ConcursoOS`, HEAD `c004812`, branch `codex/consolidacao-funcional-2026-10-19`.
- Fontes canônicas desta direção: `docs/README.md`, `docs/requirements/MASTER_SPEC.md`, `docs/architecture/REUSE_AUDIT.md` e `docs/quality/ACCEPTANCE.md`.
- Entrega: documentação de auditoria dos dois projetos, arquitetura mínima proposta, contratos/políticas, primeiro percurso e especificação preliminar NET-R01. Nenhum player novo foi implementado.
- Proposta futura: `apps/learn/` independente, React/TypeScript/Vite com versões/engines a validar na Fase 1; sem backend, dependência runtime dos projetos de referência ou migração dos resultados antigos.
- Primeira trilha: Redes do Zero à Base para CCNA; primeira unidade NET-R01. Não anunciar curso CCNA completo ou domínio baseado em leitura/autodeclaração.
- Verificação nesta fase: `npm test`, 147 aprovados (2,2 min). Validação documental e diff registradas no encerramento.
- Próxima ação: fundação mínima e redação integral da R01 nas fases seguintes, com objetivos e avaliação versionados; não expandir catálogo antes de revisar a primeira unidade.
- As seções históricas abaixo descrevem o Hub preservado. Seu escopo de manutenção e limitações continuam vigentes para o legado; não impõem thresholds ou critérios fracos ao produto novo.

## Project identity
- Purpose: Hub estatico de estudo guiado para InfraSec, redes, operacao, SOC e cloud.
- Repository root: `hub-jornada-infrasec-repo`.
- Main stack: HTML, CSS e JavaScript classico; testes Playwright em Node.js 22.

## Canonical sources
- Architecture: `ARCHITECTURE.md`.
- Requirements: solicitacoes da tarefa atual e `README.md`.
- API/contracts: 26 storage keys, tres eventos internos e regras puras documentados em `ARCHITECTURE.md`.
- Data model: schemas persistidos no `localStorage`, sem schema unificado.
- Frontend/design system: `hub-estudos-infrasec.html` e `hub-*.css`.
- Tests/build: `package.json`, `playwright.config.js` e `tests/`.

## Architecture map
- Modules: composition root ESM, core/navigation, dominio puro, catalogos, controllers inicializaveis e bridge legado unico.
- Dependency direction: data/core/domain -> features -> main/bootstrap; Provas recebe adaptive por injecao.
- Important flows: jornada, diagnostico, N0-N3, provas, evidencias, portfolio e readiness.
- Persistence: 26 keys no `localStorage`; JSON e strings cruas coexistem.
- Auth/security boundaries: aplicacao local estatica, sem autenticacao ou backend.

## Non-negotiable constraints
- Preservar nomes, formatos e fallbacks das 26 keys.
- Preservar UX, eventos, navegacao, progressao, recomendacoes e soft gating.
- Nao corrigir ainda `task-progress` corrompido nem entregavel legado sem `createdAt`.
- Preservar thresholds 70/75/80, gates, schemas, ordem storage -> evento e bugs legados caracterizados.

## Active scope
- Requested outcome: transformar todos os dias das 12 semanas em sessoes verificaveis, incluindo consolidacao no sabado e revisao no domingo.
- In scope: 84 missoes, 252 passos, perguntas, outputs, checklists, importacao de notas e evidencia obrigatoria.
- Out of scope: execucao nativa de comandos pelo navegador, API proprietaria do Packet Tracer, mudanca de progressao N0-N3, backend ou framework.

## Decisions
- 2026-08-14 - usar bridge classica `window.InfraSecStorage` - consumidores ainda sao IIFEs e a migracao geral para ES Modules esta fora do escopo.
- 2026-08-14 - manter bootstrap de `infrasec-task-progress` direto - o parse fatal e contrato caracterizado.
- 2026-08-14 - usar `window.InfraSecEvents` sobre `CustomEvent` no `window` - preserva listeners legados enquanto os scripts ainda sao IIFEs.
- 2026-08-14 - manter bridges DOM artificiais - os eventos `click/change` ainda executam controladores de UI e sincronizacao nao extraidos.
- 2026-08-14 - usar uma bridge stateless `window.InfraSecDomain` - reduz globals por arquivo e permite funcoes puras em scripts classicos.
- 2026-08-14 - controllers montam snapshots explicitos - dominio nao conhece storage, DOM, eventos ou navegacao.
- 2026-08-14 - scoring compartilha apenas thresholds e checklist - rubricas diferentes nao foram forcadas em motor universal.
- 2026-08-14 - `src/main.js` e o unico entrypoint ESM - imports estaticos preservam a inicializacao observavel em `DOMContentLoaded`.
- 2026-08-14 - catalogos sao ESM sem efeitos colaterais - controllers importam dados em vez de usar `InfraSecCatalogs`.
- 2026-08-14 - `legacy-bootstrap.js` exporta semana/template - `InfraSecLegacy`, `weeks` e `weekSelect` deixam de ser globals.
- 2026-08-14 - entregaveis usam construcao/deduplicacao central - schema e `sourceId` permanecem contratos.
- 2026-08-14 - `core/navigation.js` e a fonte unica de rota - preserva hash, alias, storage e PAGE_CHANGED.
- 2026-08-14 - controllers exportam inicializadores - `main.js` compoe features e isola falhas nao criticas.
- 2026-08-14 - features recebem dependencias cruzadas por injecao - evita imports entre features/bootstrap e ciclos.
- 2026-08-14 - `legacy-bridge.js` e o unico produtor de globals - codigo moderno usa somente imports ESM.
- 2026-08-20 - antenas de terceiros exigem execucao local e licenca declarada - Security+ Exam90 foi incorporado; XLSX Packt nao foi apresentado como simulador e repositorios sem licenca nao foram copiados.
- 2026-08-20 - SC-200/SC-300 reutilizam `infrasec-deep-certs` - novos IDs preservam o schema e os thresholds existentes.
- 2026-09-11 - os 180 passos da jornada usam metadados estruturados - cada passo possui tipo, instrucao, acao, destino e validacao sem criar persistencia nova.
- 2026-09-15 - sessoes guiadas verificaveis usam `infrasec-guided-sessions` - notas importadas geram `verified`; interpretacao e evidencia continuam obrigatorias para concluir.
- 2026-09-15 - a jornada passa a ter sete dias - sabado consolida em lab e domingo revisa erros e planeja a semana seguinte.
- 2026-09-19 - ambiente local e Docker servem os mesmos arquivos estaticos - `npm run dev` usa `scripts/static-server.cjs`; Compose usa Nginx e inclui antenas/biblioteca sem artefatos de desenvolvimento.

## Current state
- Completed: core/dominio, catalogos, controllers, navigation, composition root, bridge unico, certificacoes, conducao verificavel dos 252 passos da jornada e execucao local/Docker documentada.
- In progress: nenhuma fase adicional iniciada.
- Known issues: `Invalid time value` sem `createdAt`; JSON corrompido de task progress interrompe bootstrap.
- Verification performed: baseline arquitetural 121/121 em 2026-08-14; expansao de certificacoes 125/125 em 2026-08-20; passos acionaveis 129/129 em 2026-09-11; sessoes verificaveis e auditoria das 12 semanas 147/147, sintaxe e QA visual desktop em 2026-09-15; `npm run dev`, Compose/Nginx healthy, rotas HTTP e 147/147 testes em 2026-09-19.

## Next safe actions
- Em fase separada, adicionar CI/lint e migrar testes externos para imports ESM antes de remover as cinco fachadas globais.
