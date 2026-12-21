# Grill: card do iron depois da v0 32 1

## Bloco 1

### 1. Instalação do usuário

O `~/.claude/skills/anvil-docs/scripts/iron-card.sh` instalado é anterior à correção: ele toma o projeto do diretório corrente e recusa a spec mínima numa worktree. Rodo o `anvil-update` agora, para levar a v0.32.1 à instalação? Recomendo sim: até isso acontecer, a correção não vale fora do repositório.

- [ ] Rodar o anvil-update agora 📌
- [ ] Rodar depois, em outra sessão
- [ ] Não rodar
- [ ] Outro:

**Resposta**


---

### 2. A49: .iron/ fora do git

Num projeto com o `.iron/` fora do git, a worktree da spec nasce sem ele, e o script fica em silêncio. Corrigindo o que a A49 diz: o Importar do Iron só grava no checkout aberto, então o card aparece no checkout principal só depois do merge. Recomendo aceitar isso e corrigir o texto da A49: copiar o `.iron/` para a worktree criaria cards que somem junto com ela.

- [ ] Aceitar e corrigir o texto da A49 📌
- [ ] O new-spec.sh copia o .iron/ para a worktree
- [ ] Pedir ao Iron que leia os cards das worktrees de spec
- [ ] Outro:

**Resposta**


---

### 3. A50: card do report.md

O Iron não dá card a `docs/specs/report.md`, e o `anvil-auto` faz a chamada mesmo assim. Recomendo manter a chamada, pelo contrato de que quem decide o card é o Iron.

- [ ] Manter a chamada 📌
- [ ] Tirar a chamada do anvil-auto
- [ ] Outro:

**Resposta**


---

### 4. Caminho absoluto

Quando a `anvil-to-spec` ou o `anvil-poteto` grava numa worktree e a sessão fica em outro checkout, um caminho relativo vai para o projeto errado. Hoje só o `anvil-auto` manda usar o caminho absoluto. Recomendo pôr no texto das duas, e no delta `iron-card` do `ADAPT-RULES.md`: "documento numa worktree de outro checkout vai pelo caminho absoluto".

- [ ] Acrescentar na anvil-to-spec e no anvil-poteto 📌
- [ ] Acrescentar na regra iron-card inteira, nas 7 vendorizadas
- [ ] Não mexer: o modelo já passou o caminho absoluto na prova
- [ ] Outro:

**Resposta**


---

### 5. Harness da prova

As três rodadas vermelhas vieram do `check.py`, que fica em `workspace/`, fora do git, e não sabia da spec 023. O cenário `tospec` vai falhar do mesmo jeito. Recomendo seguir o ADR-0017 (o helper fica versionado, e a fixture e as conferências ficam em `workspace/`) e corrigir o `tospec` agora no `check.py`.

- [ ] Manter em workspace/ e corrigir o tospec agora 📌
- [ ] Versionar as conferências em anvil-sync (revê o ADR-0017)
- [ ] Manter e não mexer no tospec
- [ ] Outro:

**Resposta**


---

### 6. Push do 0fa74f7

O `0fa74f7` só fecha a A44 no acompanhamento e ainda não subiu. O `project.md` diz que trabalho sem spec vai direto na `main`. Recomendo o push agora, sem tag, porque só muda documentação.

- [ ] Push agora, sem tag 📌
- [ ] Juntar com as mudanças deste grill
- [ ] Outro:

**Resposta**


---

### 7. Worktree da 024

O branch `extension/024-card-do-iron-em-toda-skill` já entrou na `main`, e a worktree dele é a pasta desta sessão, com os `runs/` das provas. Recomendo remover a worktree e o branch no fim desta sessão, com os `runs/` movidos antes para o `workspace/` da `main`: a pasta da sessão não pode ser apagada de dentro dela.

- [ ] Remover no fim da sessão, com os runs movidos 📌
- [ ] Manter a worktree
- [ ] Remover agora
- [ ] Outro:

**Resposta**


---
