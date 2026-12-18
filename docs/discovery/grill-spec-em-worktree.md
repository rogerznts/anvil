# Grill: spec em worktree

## Bloco 1

Enviado: 2026-12-18 01:32

### 1. Onde mora a oferta

A anvil-to-spec é vendorizada e não chama o new-spec.sh: quem manda rodar o script é o perfil de tracker (docs/agents/issue-tracker.md, do template do anvil-docs). Recomendo uma flag --worktree no new-spec.sh e a pergunta no perfil, sem tocar a skill vendorizada, que exigiria regra nova no catálogo fechado de adaptação.

- [x] Flag --worktree no new-spec.sh e a pergunta no perfil de tracker 📌
- [ ] Editar a anvil-to-spec vendorizada, com regra nova de adaptação
- [ ] Só a pergunta no perfil, com o git worktree escrito à mão pela sessão
- [ ] Outro:

**Resposta**


---

### 2. Projeto sem ## Worktrees

A entrada diz 'oferece sempre' e usa a convenção do workz só quando o projeto tem a seção. Recomendo oferecer também sem ela, com git worktree add no mesmo caminho e sem provisionar.

- [x] Oferece sempre; sem a seção, git worktree puro, sem provisionar 📌
- [ ] Só oferece quando o projeto tem ## Worktrees
- [ ] Outro:

**Resposta**


---

### 3. Branch e caminho

O workz done acha o worktree pelo branch, no caminho <pai>/<repo>--<branch com / trocada por ->. Recomendo a worktree no próprio branch da spec, nesse caminho, que o workz done remove sem script novo.

- [x] Branch da spec, em <pai>/<repo>--<tipo>-<NNN>-<nome> 📌
- [ ] Branch worktree-<nome>, como os implementers
- [ ] Outro:

**Resposta**


---

### 4. Opção recomendada

Na pergunta à pessoa, qual opção vem marcada como recomendada? Recomendo a worktree, que é o motivo da entrada: o checkout principal fica livre no branch base.

- [x] Worktree nova 📌
- [ ] Checkout atual, como hoje
- [ ] Outro:

**Resposta**


---

### 5. Quem mais oferece

Também criam spec pelo new-spec.sh a anvil-poteto (spec mínima) e o anvil-auto (piloto, que troca de branch sozinho e volta ao base a cada entrada). Recomendo a oferta em quem cria pelo perfil, to-spec e poteto, e o anvil-auto fica como está.

- [ ] to-spec e poteto; o anvil-auto fica como está 📌
- [ ] Só a to-spec
- [x] Todos, inclusive o anvil-auto
- [ ] Outro:

**Resposta**


---

### 6. Sessão depois de criar

A sessão está no checkout principal. Recomendo que ela siga escrevendo a spec na worktree, por caminho absoluto, e que o handoff (anvil-next e o fim do anvil-plan) diga a pasta da worktree para abrir a próxima sessão lá.

- [x] Segue nesta sessão na worktree; o handoff aponta a pasta 📌
- [ ] Para depois de criar e pede uma sessão nova já na worktree
- [ ] Outro:

**Resposta**


---

### 7. Implementers da spec

Achado: o workz-worktree.sh create cria o worktree do implementer a partir do HEAD do checkout PRINCIPAL. Com a spec numa worktree, o principal está no base, e no Claude Code o implementer nasceria do base, sem a spec. Recomendo corrigir nesta spec: partir do HEAD do worktree de onde o gancho é chamado.

- [x] Corrigir aqui: o implementer parte do HEAD do worktree chamador 📌
- [ ] Fica de fora, como pendência registrada
- [ ] Outro:

**Resposta**


---

### 8. Provisionar falha

O número já foi reservado no origin quando a worktree é criada. Recomendo desfazer worktree e branch, deixar o número queimado (como já acontece em outras falhas) e oferecer criar no checkout atual.

- [x] Desfaz worktree e branch, número queimado, oferece o checkout atual 📌
- [ ] Mantém a worktree sem provisionar e só avisa
- [ ] Outro:

**Resposta**


---

### 9. Registro do grill

O grill feito antes da spec grava docs/discovery/grill-<slug>.md sem commit no checkout principal. No checkout atual ele acompanha o branch novo; com a worktree ficaria para trás. Recomendo mover o arquivo para o mesmo caminho dentro da worktree.

- [x] Move para o mesmo caminho na worktree 📌
- [ ] Deixa no checkout principal
- [ ] Outro:

**Resposta**


---

- Onde mora a oferta: flag `--worktree` no `new-spec.sh` e a pergunta no perfil de tracker — recomendação aceita
- Projeto sem `## Worktrees`: oferece sempre; sem a seção, `git worktree` puro, sem provisionar — recomendação aceita
- Branch e caminho: o branch da spec, em `<pai>/<repo>--<tipo>-<NNN>-<nome>` — recomendação aceita
- Opção recomendada: worktree nova — recomendação aceita
- Quem mais oferece: todos, inclusive o `anvil-auto` — recomendação não aceita
- Sessão depois de criar: segue nesta sessão na worktree; o handoff aponta a pasta — recomendação aceita
- Implementers da spec: corrigir aqui; o implementer parte do HEAD do worktree chamador — recomendação aceita
- Provisionar falha: desfaz worktree e branch, número queimado, oferece o checkout atual — recomendação aceita
- Registro do grill: move para o mesmo caminho na worktree — recomendação aceita

## Bloco 2

Enviado: 2026-12-18 01:40

### 1. anvil-auto em worktree

Fato do código do omp: os implementers isolados (task com isolated) saem do repositório do diretório da sessão, e o omp aplica os commits deles no branch desse checkout. O piloto roda a spec inteira na mesma sessão, aberta no checkout principal, que fica no base: com a spec numa worktree, os implementers sairiam do base e os commits cairiam no base. Recomendo o piloto perguntar uma vez, junto do sim do roteiro, e com worktree ele cria a worktree de cada spec, escreve spec e tickets nela e para a spec antes do despacho, como parada com o handoff para uma sessão aberta na pasta, seguindo a corrente pelo que não depende dela.

- [x] Pergunta junto do sim do roteiro; com worktree, para cada spec antes do despacho e segue a corrente 📌
- [ ] O anvil-auto fica como está, no checkout atual, e o motivo vai para a spec
- [ ] Com worktree, o piloto despacha sem isolated, um implementer por vez, com cd na worktree
- [ ] Outro:

**Resposta**


---

### 2. poteto em worktree

O mesmo fato vale para a anvil-poteto: ela implementa na própria sessão e abre subagentes, que trabalham no diretório da sessão, o checkout principal. Recomendo que, escolhida a worktree, a poteto crie a spec mínima nela e pare com o handoff para uma sessão aberta na pasta, que continua o trabalho.

- [x] Escolhida a worktree, cria a spec mínima e para com o handoff para a pasta 📌
- [ ] Segue na mesma sessão, com cd e caminho absoluto em todo comando e subagente
- [ ] A poteto não oferece worktree
- [ ] Outro:

**Resposta**


---

- anvil-auto em worktree: pergunta junto do sim do roteiro; com worktree, para cada spec antes do despacho e segue a corrente — recomendação aceita
- poteto em worktree: escolhida a worktree, cria a spec mínima e para com o handoff para a pasta — recomendação aceita

## Bloco 3

Enviado: 2026-12-18 01:42

### 1. Retomada na worktree

A sessão aberta na worktree retoma a spec do anvil-auto pela Retomada que já existe. Fato: numa worktree, git checkout <base> falha, porque o base está no checkout principal, e o fechamento por merge local e o laço da corrente fazem esse checkout. Recomendo que a retomada numa worktree feche só aquela spec, com o merge local rodado no checkout principal por git -C (o PR não muda), e termine sem seguir a corrente, que continua quando o piloto é chamado de novo no checkout principal.

- [x] Fecha só a spec, merge local por git -C no principal, e termina sem seguir a corrente 📌
- [ ] Fecha a spec e segue a corrente, criando as próximas worktrees a partir do principal por git -C
- [ ] Outro:

**Resposta**


---
- Retomada na worktree: fecha só a spec, merge local por `git -C` no checkout principal, e termina sem seguir a corrente — recomendação aceita

## Confirmação

Enviado: 2026-12-18 01:47

**Mecanismo**

- O `new-spec.sh` ganha a flag `--worktree`: cria o branch da spec numa worktree nova em `<pai>/<repo>--<tipo>-<NNN>-<nome>`, a convenção do `workz done`, e deixa o checkout principal no branch base.
- Com `## Worktrees` no `.claude/rules/anvil.md`, roda o `provisionar:` dentro dela; sem a seção, é `git worktree` puro, sem provisionar.
- Se o `provisionar:` falha: desfaz worktree e branch, o número reservado fica queimado, e a pessoa recebe a oferta de criar no checkout atual.
- O registro do grill sem commit em `docs/discovery/` vai para o mesmo caminho na worktree.
- O `workz-worktree.sh create` passa a criar o worktree do implementer a partir do HEAD do worktree de onde é chamado, não do checkout principal.

**Oferta**

- A pergunta mora no perfil de tracker do `anvil-docs`, sem mexer na `anvil-to-spec` vendorizada, e aparece sempre, com a worktree recomendada e o checkout atual como alternativa.
- `anvil-to-spec`: a sessão segue escrevendo a spec na worktree; o handoff (`anvil-next` e o fim do `anvil-plan`) aponta a pasta para a próxima sessão.
- `anvil-poteto`: escolhida a worktree, cria a spec mínima nela e para com o handoff para a pasta.
- `anvil-auto`: pergunta uma vez, junto do sim do roteiro; com worktree, escreve spec e tickets de cada entrada na worktree, para a spec antes do despacho com o handoff, e segue a corrente pelo que não depende dela.
- Retomada do `anvil-auto` numa worktree: fecha só aquela spec, com o merge local por `git -C` no checkout principal (o PR não muda), e termina sem seguir a corrente.

**Fora**: mover uma spec existente para worktree; remover a worktree no fim da spec.

**Glossário**: entraram *Checkout principal* e *Worktree da spec*.

### 1. Confirmação

- [x] Confirmar 📌
- [ ] Ajustar
- [ ] Outro:

**Resposta**


---
