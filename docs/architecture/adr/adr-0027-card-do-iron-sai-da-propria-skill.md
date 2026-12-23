# ADR-0027 — O card do Iron sai da própria skill, e uma checagem guarda a chamada

- Status: substituído pelo [ADR-0031](./adr-0031-documento-gravado-ja-e-o-card-do-iron.md) em 2026-12-22 — o documento gravado já é o card do Iron, e a chamada e a checagem saíram
- Data: 2026-12-18
- Origem: [spec 024](../../specs/archive/024-extension-card-do-iron-em-toda-skill/spec.md), toda skill que grava ou move um documento em `docs/` chama o card do Iron
- Revê em parte o [ADR-0026](./adr-0026-card-do-iron-sai-por-diretiva.md) — o card do Iron sai por diretiva, e as skills vendorizadas não mudam —: a chamada do card sai da própria skill; a parte da `minimal-spec` do poteto continua valendo
- Exceção nomeada ao [ADR-0001](./adr-0001-skills-vendorizadas-seguem-o-padrao-original.md) — as skills vendorizadas seguem o padrão original —, pela regra `iron-card`, que continua valendo para o resto

## Contexto

O ADR-0026 pôs uma costura só entre o anvil e o Iron, o
`anvil-docs/scripts/iron-card.sh`, e deixou a lista de quem chama numa diretiva,
a seção "Card do Iron" do `claude_boot.md`. As skills autorais ganharam o passo
no próprio texto; as vendorizadas o recebiam só pela diretiva. A consequência
"contra" do ADR-0026 era exatamente esta: a chamada nas vendorizadas depende de
o modelo seguir uma diretiva que não fica colada na skill.

Na prática, a diretiva não bastou:

- **A chamada fica longe da gravação.** A `anvil-to-spec`, o grill, a
  `anvil-domain-modeling` e a `anvil-research` gravam o documento num passo e
  recebem o card de uma seção das diretivas lida no começo da sessão. Uma sessão
  longa, um subagente ou um harness que corte o contexto perdem a ligação, e o
  card que falta só aparece no próximo Importar do Iron.
- **A lista escrita à mão ficou incompleta.** O piloto automático grava o
  roteiro, o relatório e as cópias de anexo em `docs/discovery/`; a
  `anvil-to-tickets` e a `anvil-wayfinder` gravam tickets e o mapa; o
  `anvil-docs adopt` move documentos e o `scaffold` os cria. Nenhum estava na
  lista.
- **Nada acusava a falta.** Uma skill nova, ou um merge com o upstream, podia
  passar a gravar sem chamar, e só quem abrisse o Workspace percebia.

## Decisão

**A chamada mora na skill, no ponto em que o documento nasce.** Toda skill do
anvil que grava ou move um documento em `docs/` traz, no próprio texto e ao lado
da gravação, o comando
`bash "$HOME/.claude/skills/anvil-docs/scripts/iron-card.sh" <documento>`, com o
caminho do documento gravado ou, no move, o caminho novo, e a regra da linha que
ele imprime: vai para o relatório final da skill, e sem linha o relatório não
menciona o card, o Iron nem o script. Editar um documento que já existe sem
mudá-lo de lugar, como a linha `Review:` ou `Status:` de um ticket, não chama; a
exceção é o `append` do `archive` num destino que já existe, que muda o conteúdo
que o card mostra.
Nas autorais, o passo entra direto no payload: o `adopt` e o `scaffold` do
`anvil-docs` e o `anvil-auto` da camada omp o ganharam; o `archive`, que já
chamava para o `spec.md` arquivado, passa a chamar para cada documento que move
para `archive/`, com o caminho novo, e para cada documento que a promoção grava
ou altera em `copy` ou `append`; o `security`, o `anvil-distill` e o
`anvil-browser-qa` já o tinham. A regra da linha impressa, que o ADR-0026 deixava
só na diretiva, passa a estar no texto de cada uma delas, junto do comando.

**As vendorizadas, pela regra `iron-card`.** A regra de julgamento nova do
catálogo fechado, com a seção no `ADAPT-RULES.md` e o registro no `adapt:` do
`anvil-skills.yaml`, vale para a `anvil-to-spec`, a `anvil-to-tickets`, a
`anvil-wayfinder`, a `anvil-grilling`, a `anvil-domain-modeling`, a
`anvil-research` e o `anvil-poteto`. O delta é um parágrafo por skill, no ponto
da gravação, e nada mais muda nelas. É uma exceção nomeada ao ADR-0001, como a
`ask-rounds` do [ADR-0021](./adr-0021-grill-pergunta-pela-ferramenta-do-harness.md)
— o grill pergunta pela ferramenta de pergunta do harness, em blocos de até 10 —
e a `minimal-spec` do ADR-0026: o ADR-0001 continua valendo para todo o resto da
skill. No `anvil-poteto`, o parágrafo fica ao lado da `minimal-spec`, que deixa
de dizer que o card da spec mínima sai pela diretiva.

**A lista de quem chama é a checagem.** O script do repositório
`.claude/skills/anvil-sync/scripts/iron-card-check.py` lê as skills do payload,
as da camada omp inclusive, e acusa:

- cada caminho sob `docs/` mencionado num arquivo de skill que não traz a
  chamada do `iron-card.sh` no **mesmo arquivo**. A cobertura é por arquivo, e
  não pela skill inteira, para que a chamada de um verbo, como a do `archive`,
  não aprove outro, como o `adopt`;
- cada skill com `iron-card` no `adapt:` do manifesto sem a chamada em algum
  arquivo dela, porque elas gravam pelo perfil do tracker sem nomear o caminho;
- cada exceção que não casa com nenhuma menção, para a lista não apodrecer.

A menção que não é gravação nem move — leitura, `docs/agents/`, `docs/index.md`,
edição de documento existente, formato num arquivo de referência que a skill só
lê — fica em `iron-card-exceptions.txt`, ao lado do script, uma por linha, com o
escopo, o caminho e o motivo. O escopo é a skill inteira ou, quando a skill
também grava o caminho, só o arquivo que não o grava, como o `ADR-FORMAT.md` do
`anvil-domain-modeling`. A exceção que só casa em arquivo que já traz a chamada
também é acusada, porque não isenta nada. O script tem teste em
`node --test`, sobre árvores de skills e manifestos temporários, e roda no
comando de verificação do `.claude/rules/anvil.md`, que é o CI do anvil: o
`gate.sh` e a guarda de merge o executam como o resto do comando.

**A diretiva encolhe.** A seção "Card do Iron" das diretivas perde a lista de
skills e momentos e o parágrafo da `anvil-to-tickets` fora da lista. Ela fica
com quem chama — a sessão principal ou, num documento gravado por subagente, ela
ao receber o caminho — e com a regra da linha impressa, e aponta que cada skill
traz a própria chamada e que a checagem a guarda.

**O contrato com o Iron não muda.** O `iron-card.sh` continua sendo a única
costura, e o script do Iron continua decidindo o que ganha card. O anvil chama
para todo documento gravado ou movido; para ticket, o Iron responde que não cria
card.

## Alternativas descartadas

- **Manter a diretiva e completar a lista.** Corrigiria as skills que faltavam,
  mas não o problema: a chamada continuaria longe da gravação, dependendo de a
  sessão lembrar dela, e a próxima skill que passasse a gravar ficaria de fora
  sem que nada acusasse.
- **A chamada no perfil do tracker** (`issue-tracker-anvil.md`). Continua
  descartada pelo motivo do ADR-0026: o grill, a pesquisa e o glossário não leem
  o perfil, e o perfil voltaria a depender de a sessão ligá-lo ao momento da
  gravação.
- **Cobertura pela skill inteira na checagem.** Mais simples, mas uma chamada em
  qualquer arquivo aprovaria a skill toda: o `archive` do `anvil-docs` teria
  aprovado o `adopt` e o `scaffold`, que gravavam sem chamar.
- **Uma lista de quem chama escrita à mão ao lado da checagem.** Seria a
  diretiva de novo, noutro arquivo. A checagem deriva a lista das próprias
  skills e do `adapt:` do manifesto; o que se escreve à mão é só a exceção, com o
  motivo, e a exceção que deixa de casar é acusada.
- **Um CI hospedado para rodar a checagem.** O anvil não tem `.github/` nem
  outro CI. O lugar que roda em todo commit e merge é o comando de verificação,
  e a checagem entra nele.

## Consequências

**A favor.** O card não depende mais de a sessão lembrar de uma diretiva: a
chamada está no texto que o modelo lê na hora de gravar, nos três harnesses.
Uma skill nova que grave em `docs/` sem chamar, ou um merge com o upstream que
apague o parágrafo, falha na verificação, e não no Workspace de alguém. A lista
de quem chama tem um lugar só, as skills, e a checagem a lê delas. Quem usa o
anvil sem o Iron não vê diferença: sem `.iron/`, o script não faz nada e não diz
nada.

**Contra.** Sete skills vendorizadas ganham delta permanente, de um parágrafo
cada, e um merge em que o upstream mexa no trecho pede julgamento à mão — o custo
que o ADR-0026 quis evitar. A lista de exceções precisa de manutenção: toda
menção nova a `docs/` que não é gravação entra nela, com o motivo, ou a
verificação falha. A checagem é textual: ela vê a menção ao caminho e a chamada
no mesmo arquivo, não a ordem dos passos nem se a chamada está no ponto certo. O
card continua só nascendo depois de o Iron abrir ao menos uma vez na máquina,
com `node` no PATH.
