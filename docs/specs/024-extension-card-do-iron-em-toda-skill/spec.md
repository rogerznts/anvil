# 024 — Toda skill que grava ou move um documento em `docs/` chama o card do Iron

**Status:** ready-for-agent

A spec 019 — as skills do anvil criam o card do Iron, e o poteto abre ticket ou
spec mínima — fez o anvil chamar o `iron-card.sh` depois de gravar um documento.
Nas skills autorais, o passo ficou no texto delas; nas vendorizadas, ficou só na
diretiva "Card do Iron", e a chamada passou a depender de a sessão lembrar dela.
O [ADR-0026](../../architecture/adr/adr-0026-card-do-iron-sai-por-diretiva.md) —
o card do Iron sai por diretiva, e as skills vendorizadas não mudam — registrou
esse custo como "contra". Esta spec o paga: a chamada passa a morar no texto de
toda skill que grava ou move um documento em `docs/`, e uma checagem no comando
de verificação do anvil recusa a skill que grava sem chamar.

## Problem Statement

Quem usa o anvil num projeto aberto no Iron vê documento sem card no Workspace,
mesmo depois da spec 019.

- **A chamada depende da memória da sessão.** A `anvil-to-spec`, o grill, a
  `anvil-domain-modeling` e a `anvil-research` não trazem o passo no texto. Ele
  vem de uma seção das diretivas, longe do ponto em que o documento é gravado, e
  uma sessão longa, um subagente ou um harness que corte o contexto o perdem. O
  card que falta só aparece no próximo Importar.
- **Há quem grave e não esteja na lista.** O piloto automático grava o roteiro,
  o relatório e as cópias de anexo em `docs/discovery/`; a `anvil-to-tickets` e a
  `anvil-wayfinder` gravam tickets e o mapa; o `anvil-docs adopt` move documentos
  para a árvore do anvil e o `scaffold` cria os que abrem a árvore. Nenhum deles
  chama o script, nem pela diretiva.
- **Nada acusa a falta.** Uma skill nova, ou um merge com o upstream, pode passar
  a gravar um documento sem chamar o script, e só quem abrir o Workspace percebe.

## Solution

- **A chamada no ponto em que o documento nasce.** Toda skill do anvil que grava
  ou move um documento em `docs/` traz, no próprio texto e no ponto da gravação, o
  comando do `iron-card.sh` com o caminho do documento e o que fazer com a linha
  que ele imprime. Vale para roteiro, relatório, spec, ticket, mapa, discovery,
  ADR, glossário, pesquisa, destilação, QA, registro de auditoria, adoção,
  scaffold e arquivamento.
- **As vendorizadas por uma regra de catálogo.** As skills vendorizadas que
  gravam documento ganham o passo por uma regra nova do catálogo de adaptações,
  `iron-card`, com o delta estreito de cada uma declarado no `ADAPT-RULES.md`.
- **Uma checagem que acusa quem esqueceu.** Um script do repositório lê as skills
  do payload e lista cada caminho que uma skill grava sem chamar o script. Ele
  entra no comando de verificação do `.claude/rules/anvil.md`, que é o CI do
  anvil, e sai 0 sobre as skills do anvil.
- **A diretiva encolhe.** A lista de quem chama sai da diretiva "Card do Iron":
  quem chama é a própria skill, e a checagem guarda isso. A diretiva fica com a
  regra comum a toda chamada, que é a sessão principal chamar e o que fazer com a
  linha impressa.

Quem decide o que ganha card continua sendo o script do Iron. O anvil chama para
todo documento gravado ou movido; para ticket, por exemplo, o Iron responde que
não cria card, porque lê `issues/` a cada pedido. Quem usa o anvil sem o Iron não
vê diferença: sem `.iron/`, o script não faz nada e não diz nada.

## User Stories

1. Como quem usa o anvil com o Iron, quero que a spec gravada pela `anvil-to-spec` vire card mesmo numa sessão longa, para o card não depender de a sessão lembrar de uma diretiva.
2. Como quem usa o anvil com o Iron, quero que o registro do grill em `docs/discovery/` vire card depois do primeiro bloco gravado, pela própria `anvil-grilling`, para acompanhar as decisões no Workspace.
3. Como quem usa o anvil com o Iron, quero que cada ADR gravado pela `anvil-domain-modeling` vire card pelo texto da skill, para achar as decisões no Workspace.
4. Como quem usa o anvil com o Iron, quero que o glossário vire card na primeira gravação, e não a cada termo, para ele não se repetir.
5. Como quem usa o anvil com o Iron, quero que a pesquisa da `anvil-research` vire card quando o subagente devolve o caminho, para a pesquisa não se perder.
6. Como quem usa o anvil com o Iron, quero que o roteiro gravado pelo piloto automático vire card, para ver o plano de várias specs no Workspace.
7. Como quem usa o anvil com o Iron, quero que o relatório do piloto automático vire card, para acompanhar a execução dele.
8. Como quem usa o anvil com o Iron, quero que as cópias de anexo que o piloto grava em `docs/discovery/` virem card, para o material do grill ficar visível.
9. Como quem usa o anvil com o Iron, quero que a `anvil-to-tickets` e a `anvil-wayfinder` chamem o script para cada ticket e para o mapa, para o Iron decidir o que mostrar sem que o anvil adivinhe.
10. Como quem usa o anvil com o Iron, quero que a spec mínima do `anvil-poteto` vire card pela própria skill, como as outras specs.
11. Como quem usa o anvil com o Iron, quero que o `anvil-docs adopt` chame o script para cada documento que move ou cria, para a árvore adotada aparecer no Workspace com os caminhos novos.
12. Como quem usa o anvil com o Iron, quero que o `anvil-docs scaffold` chame o script para os documentos que cria, para a árvore nova aparecer no Workspace.
13. Como quem usa o anvil com o Iron, quero que o `anvil-docs archive` chame o script para cada documento que move para `archive/` e para cada documento que a promoção grava, para nenhum card mostrar "arquivo ausente".
14. Como quem usa o anvil com o Iron, quero que a destilação, o checklist de QA e o registro da auditoria continuem virando card, como desde a spec 019.
15. Como quem usa o anvil com o Iron, quero que o relatório final da skill traga a linha do script só quando ele imprimir uma, para saber quando o Importar vai cobrir.
16. Como quem usa o anvil sem o Iron, quero que nada mude no que a skill faz nem no que ela diz, para o anvil seguir como sempre.
17. Como quem usa o anvil, quero que uma falha do script não interrompa a skill, porque o documento é o produto.
18. Como quem usa o anvil no Claude Code, no Codex ou no omp, quero o mesmo comportamento nos três, porque a chamada está no texto da skill, que os três leem.
19. Como quem mantém o anvil, quero uma checagem que liste cada caminho que uma skill grava sem chamar o script, para a falta aparecer na verificação, e não no Workspace de alguém.
20. Como quem mantém o anvil, quero que a checagem rode no comando de verificação do `.claude/rules/anvil.md`, para ela valer em todo commit e em todo merge pela guarda.
21. Como quem mantém o anvil, quero que a checagem acuse a skill vendorizada que perdeu o passo num merge com o upstream, para o sync não apagar a chamada em silêncio.
22. Como quem mantém o anvil, quero que cada menção a `docs/` que não é gravação fique registrada como exceção, com o motivo, para a checagem não virar ruído e a exceção ser revisável.
23. Como quem mantém o anvil, quero que a checagem tenha teste automatizado, para ela não aprovar nem recusar por engano.
24. Como quem mantém o anvil, quero o delta de cada vendorizada declarado no catálogo, para o merge 3-way saber o que é do anvil.
25. Como quem mantém o anvil, quero a decisão de levar a chamada para dentro das vendorizadas gravada num ADR que revê em parte o ADR-0026, para ninguém refazer a discussão.
26. Como quem mantém o anvil, quero a lista de quem chama num lugar só, que é a checagem sobre as skills, e não mais uma lista escrita à mão na diretiva.

## Implementation Decisions

- **O contrato com o Iron não muda.** O `iron-card.sh` da spec 019 continua sendo a única costura: recebe o caminho do documento, roda da raiz do projeto, sai 0 em todo caso, não imprime nada sem `.iron/` e imprime no máximo uma linha com o Iron. Esta spec não mexe nele.
- **O passo em cada skill.** Um passo igual em toda skill que grava ou move documento, no ponto da gravação:
  - **O comando:** `bash "$HOME/.claude/skills/anvil-docs/scripts/iron-card.sh" <documento>`, da raiz do projeto, com o caminho do documento gravado ou, no move, o caminho novo.
  - **A saída:** a linha impressa vai para o relatório final da skill; sem linha, o relatório não menciona o card, o Iron nem o script.
  - **Quando, por tipo de documento:**
    - spec e spec mínima: depois de gravar o `spec.md`;
    - ticket e mapa: depois de gravar cada arquivo;
    - registro do grill: depois do primeiro bloco gravado;
    - ADR: depois de cada um; glossário: só na primeira gravação;
    - pesquisa e destilação: quando o subagente devolve o caminho;
    - roteiro e relatório do piloto: depois de cada gravação que é commitada;
    - cópia de anexo em `docs/discovery/`: depois de gravá-la;
    - adoção: para cada documento movido ou criado, depois do move;
    - scaffold: para cada documento criado;
    - arquivamento: para cada documento movido da pasta da spec, com o caminho novo, depois do move, e para cada documento que a promoção grava ou altera em `copy` ou `append`;
    - QA e auditoria: como já estão desde a spec 019.
  - **Fora do passo:** editar um documento que já existe sem mudá-lo de lugar, como a linha `Review:`, `Status:` ou `PR:` de um ticket, não chama o script. O card já existe ou o Iron lê o arquivo sozinho.
- **As skills autorais.** O `anvil-docs` (verbos `adopt` e `scaffold`) e o piloto automático da camada omp (`anvil-auto`) ganham o passo direto no texto. O `anvil-docs archive`, que só chamava para o `spec.md` arquivado, passa a chamar para cada documento movido e promovido. O `security`, o `anvil-distill` e o `anvil-browser-qa` já têm o comando e ganham no texto a regra da linha impressa, que antes apontava para a diretiva.
- **As vendorizadas, pela regra nova `iron-card`.** Regra de julgamento do catálogo, no molde do `ask-rounds`, com a seção no `ADAPT-RULES.md` e o registro no `adapt:` do `anvil-skills.yaml`:
  - **Onde se aplica:** `anvil-to-spec`, `anvil-to-tickets`, `anvil-wayfinder`, `anvil-grilling`, `anvil-domain-modeling`, `anvil-research` e `anvil-poteto`.
  - **O delta:** um parágrafo por skill, no ponto em que ela grava o documento, com o comando e a regra da saída. Nada mais muda nelas.
  - **Convivência:** no `anvil-grilling`, fica por cima do `ask-rounds` e do `iron-grill`; no `anvil-poteto`, ao lado da `minimal-spec`, que deixa de dizer que o card da spec mínima sai pela diretiva.
  - **Estreita:** num merge em que o upstream mexa no trecho, o parágrafo do anvil ganha; se o upstream deixar de gravar o documento, a regra sai da skill.
- **A checagem.** Um script do repositório, em `anvil-sync`, porque confere as skills do próprio anvil e não vai no degit:
  - **Entrada:** a árvore de skills do payload, incluindo as da camada omp.
  - **O que é gravação:** é a união de duas fontes:
    - toda menção a um caminho sob `docs/` no texto de uma skill. A menção que não é gravação nem move fica numa lista de exceções ao lado do script, uma por linha, com o escopo, o caminho e o motivo: leitura, `docs/agents/`, `docs/index.md`, edição de documento existente ou formato: arquivo de referência que a skill só lê. O escopo é a skill inteira ou, quando a skill também grava o caminho, só o arquivo que não o grava (`<skill>/<arquivo>`);
    - toda skill com `iron-card` no `adapt:` do manifesto, que grava pelo perfil do tracker sem nomear o caminho.
  - **Saída:** sai 0 quando toda menção de gravação tem a chamada do `iron-card.sh` no mesmo arquivo da skill, e toda skill com `iron-card` no manifesto a tem em algum arquivo. A cobertura é por arquivo, e não pela skill inteira, para que a chamada de um verbo, como a do `archive`, não aprove outro, como o `adopt`. Senão, sai 1 e lista cada skill, o arquivo e o caminho sem chamada, um por linha. Exceção que não casa com nenhuma menção, ou que só casa em arquivo que já traz a chamada, também é acusada, para a lista não apodrecer.
  - **O CI do anvil:** o repositório não tem CI hospedado. A checagem entra no comando de verificação do `.claude/rules/anvil.md`, ao lado do `vendor-sync.sh verify` e do `node --test`, com o custo medido, e roda pelo `gate.sh` e pela guarda de merge como o resto do comando.
- **A diretiva "Card do Iron" encolhe.** No `claude_boot.md`, a lista de skills e momentos sai. A seção fica com quem chama, que é a sessão principal ou, num documento de subagente, ela ao receber o caminho, e com a regra da linha impressa. Ela aponta que cada skill traz a própria chamada e que a checagem a guarda. O parágrafo do `anvil-to-tickets` fora da lista também sai.
- **ADR novo, que revê em parte o ADR-0026, na parte do card.** "O card do Iron sai da própria skill, e uma checagem guarda a chamada". Ele registra:
  - por que a diretiva não bastou, que é a consequência "contra" do ADR-0026;
  - a regra `iron-card` como exceção nomeada ao ADR-0001 — as skills vendorizadas seguem o padrão original;
  - a checagem como a lista de quem chama.

  O ADR-0026 mantém `Status: aceito` e ganha a linha `- Revisto em parte pelo [ADR-0027](...)`, na forma do ADR-0003 e do ADR-0010, e continua valendo na parte da `minimal-spec` do poteto; o ADR novo traz `- Revê em parte o [ADR-0026](...)`.
- **Glossário.** O termo **Card do Iron** fica como está. A checagem não ganha termo: é um script de manutenção, não conceito do domínio.

## Testing Decisions

- **O que é um bom teste.** Afirma o que quem roda vê: o código de saída, as linhas listadas e o que fica em `.iron/cards/` do projeto. Não testa a redação do passo nem da diretiva.
- **A checagem, pelo `node --test`.** O teste roda o script como CLI sobre árvores de skills temporárias e um manifesto temporário, e cobre:
  - toda gravação com chamada: sai 0 sem listar nada;
  - caminho sob `docs/` sem chamada e sem exceção: sai 1 e lista a skill, o arquivo e o caminho;
  - menção listada como exceção: não é acusada;
  - exceção que não casa com nenhuma menção: é acusada;
  - exceção presa a um arquivo: isenta só as menções daquele arquivo;
  - exceção que só casa em arquivo com a chamada: é acusada;
  - skill com `iron-card` no manifesto sem a chamada no texto: é acusada;
  - skill da camada omp: é lida como as do payload.
  - **Prior art:** `iron-card.test.cjs` e `guard-spec-merge.test.cjs`, que rodam o script de verdade sobre diretórios temporários.
- **A checagem sobre o anvil.** Sai 0 sobre as skills do payload, e roda no comando de verificação do `.claude/rules/anvil.md`, com o custo medido no mesmo commit.
- **O `vendor-sync.sh verify`.** Passa com a regra `iron-card` registrada. Cada vendorizada bate com o upstream mais os deltas declarados.
- **A prova no harness real** (ADR-0017 — a prova roda pelo caminho real, e resultado inválido não conta como verde —, `proof.sh`). Num projeto de `workspace/` com `.iron/` e o `iron-card.mjs` verdadeiro do Iron num `IRON_STATE` temporário, **com o HOME dev sem a diretiva "Card do Iron"**, para provar que a chamada vem da skill e não da diretiva:
  - o grill deixa o card do registro em `docs/discovery/`;
  - a `anvil-to-spec` deixa o card da spec;
  - a `anvil-domain-modeling` deixa o card do ADR;
  - o `anvil-docs archive` deixa o card da spec reapontado para `docs/specs/archive/`;
  - cada card aponta para o caminho certo em `.iron/cards/`;
  - sem `.iron/`, a `anvil-to-spec` termina sem nenhuma linha do card no relatório.

## Out of Scope

- **Decidir quais documentos ganham card.** É do script do Iron (ADR 0009 do Iron). O anvil chama para todo documento gravado ou movido e repassa o que o Iron responde.
- **O Iron ler `issues/` como card.** O anvil chama o script para ticket, e o Iron segue respondendo que ticket não ganha card.
- **Mudar o `iron-card.sh`, o contrato com o Iron ou o formato dos cards em `.iron/cards/`.**
- **Chamar o script em edição de documento que já existe e não muda de lugar**, como as linhas `Review:`, `Status:` e `PR:` dos tickets.
- **Documento fora de `docs/`**, como o `design.md` da `anvil-ui-study`, o handoff em diretório temporário e os `learning-records/` da `anvil-teach`.
- **Um CI hospedado para o anvil.** A checagem roda no comando de verificação.

## Further Notes

- **Origem.** A entrada `card-do-iron-em-toda-skill` do `docs/specs/roadmap.md`, que não tem documento de Discovery próprio; a
  [spec 019](../archive/019-feature-card-do-iron-nas-skills/spec.md) — as skills do anvil criam o card do Iron, e o poteto abre ticket ou spec mínima —;
  e o [ADR-0026](../../architecture/adr/adr-0026-card-do-iron-sai-por-diretiva.md), cuja consequência "contra" é o problema desta spec.
- **Contradiz o ADR-0026, de propósito.** O ADR-0026 descartou "uma regra de catálogo por skill vendorizada, que cole a chamada no arquivo", porque daria delta permanente por um passo que a diretiva cobria. A entrada do roteiro pede a chamada "sem depender da sessão lembrar", e a diretiva depende. O delta é de um parágrafo por skill, e a checagem acusa a perda dele num merge com o upstream.
- **"Rodada no CI do anvil".** O anvil não tem `.github/` nem outro CI hospedado. O lugar que roda em todo commit e merge é o comando de verificação do `.claude/rules/anvil.md`, executado pelo `gate.sh` e pela guarda de merge. A spec o lê como o CI da entrada.
- **Quando o card aparece.** O script do Iron só existe depois de o Iron abrir ao menos uma vez na máquina, com `node` no PATH. Antes disso, o Importar do Iron cobre, como na spec 019.
- **O registro do grill não é commitado** (`anvil-grilling`: "never commit it"). O card dele aponta para um arquivo local, e isso basta para o Workspace, que é local.
- **Versão.** Bloco com spec e regra de catálogo nova: minor, pela seção "Versão e release" do `project.md`.
