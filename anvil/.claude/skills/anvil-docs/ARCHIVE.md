# Verbo `archive` — fechar uma spec

Promove o que virou canônico e move a spec para `archive/`.

## Quando

Depois do último ticket fechar e **antes de abrir o PR**, no mesmo branch da
spec:

```
tickets resolved → /anvil-docs archive → /anvil-open-pr → merge
```

Promover e mover são mudança em arquivo, e mudança em arquivo precisa de um
commit. Depois do merge não sobra branch onde commitar: seria um segundo PR só
para mover pasta, e no intervalo a spec fica no branch padrão sem arquivar —
exatamente o buraco que a guarda de merge existe para fechar. Rodando antes, o
move e o ADR promovido entram no diff que o revisor já vai olhar.

A guarda impõe a ordem: `validate.sh ship-ready` sai 1 enquanto a spec do branch
não estiver sob `docs/specs/archive/` no commit, e o hook bloqueia o `git merge` e
a criação do PR, pelo `gh` (`gh pr create` e `gh api` com `POST` em `pulls`) ou
pelo `tea` (`tea pr create`). O move só conta depois de commitado.

## Pré-condição

Todo ticket em `issues/` com `Status: resolved` e sem caixa `- [ ]` aberta. Se
houver ticket aberto, ou resolvido com caixa aberta, **pare e liste quais** — é a
mesma checagem que o hook de merge faz, e adiantá-la aqui poupa o usuário de
descobrir no merge.

O usuário pode arquivar mesmo assim, se disser explicitamente. Nesse caso,
registre no relatório final quais tickets ficaram abertos.

## 1. Levantar as promoções

Varra `docs/specs/{id}/` atrás de arquivos com front-matter `promote:`.

```yaml
---
promote: docs/architecture/adr/adr-0007-coupon-service.md
promote_mode: copy
---
```

O front-matter precisa começar na coluna zero. Mapa raiz indentado não é lido —
reporte como erro, não ignore em silêncio.

`promote_mode` ausente: trate como `manual` e diga que assumiu isso.

## 2. Mostrar o plano

Tabela: *arquivo · destino · modo · o destino já existe?*

Espere aprovação. Promoção escreve na base do projeto, e a base é o que todo
mundo lê.

## 3. Aplicar

| modo | o que faz |
|---|---|
| `copy` | copia para o destino. **Se o destino existir, pergunte antes.** O destino tem que ficar byte a byte igual à origem |
| `append` | anexa o corpo, sem o front-matter, ao fim do destino. Se o destino não existir, crie |
| `manual` | não aplica. Imprime o arquivo, o destino sugerido e por quê. Padrão do `prd-delta.md` |

**Link relativo é a armadilha do `copy`.** O arquivo tem que ficar idêntico à
origem, então todo link dentro dele precisa resolver **no destino**, não onde ele
está hoje. Antes de copiar, confira os links e avise se algum quebra.

Cada destino que o `copy` grava ou o `append` cria ou altera ganha a chamada do
card do Iron no passo 5, junto com os documentos movidos.

Sem `promote:`, o artefato congela dentro da spec arquivada. Isso é o padrão e
está certo — a maioria dos artefatos de spec é da spec.

## 4. Mover

`docs/specs/{id}/` → `docs/specs/archive/{id}/`.

Mova, não copie. A spec arquivada é imutável **a partir do merge**: mudança
posterior no assunto abre uma spec nova do tipo `extension`, ligada a esta.

Entre o move e o merge ainda é o mesmo PR, e o `/anvil-open-pr` escreve mais uma
vez nos tickets — a linha `**PR:**` com a URL. Isso é o fechamento terminando,
não uma revisão da spec.

## 5. Card do Iron

Logo depois do move, e antes do `index`, rode da raiz do projeto o script do card
do Iron uma vez por documento: cada arquivo que o move levou para
`docs/specs/archive/{id}/`, com o caminho novo, e cada destino que o passo 3
gravou ou alterou em `copy` ou `append`:

```bash
bash ~/.claude/skills/anvil-docs/scripts/iron-card.sh docs/specs/archive/{id}/spec.md
bash ~/.claude/skills/anvil-docs/scripts/iron-card.sh <cada outro documento movido ou promovido>
```

Num projeto aberto no Iron, o card de cada documento movido passa a apontar para
o arquivo, e o Workspace não mostra "arquivo ausente"; o que ganha card é decisão
do script do Iron. Sem `.iron/` o script não diz nada, e uma falha dele nunca
interrompe o `archive`. Cada linha que ele imprimir vai para o relatório final;
sem linha impressa, o relatório não menciona o card, o Iron nem o script.

## 6. Índice e relatório

Rode o verbo `index`.

Reporte: o que foi promovido e para onde · o que ficou congelado na spec · o que
saiu como `manual` e ainda espera o usuário · ticket aberto, se o usuário
arquivou mesmo assim · as linhas do script do card do Iron, se ele imprimiu
alguma.
