# ADR-0030 — A skill de apresentação é a do Bento, vendorizada como `anvil-slides`

- Status: aceito
- Data: 2026-12-22

## Contexto

O anvil não tinha skill de apresentação. A máquina do operador tinha a
`bento-slides` instalada à parte, no diretório de usuário, sem pin e sem registro
no manifesto.

O Bento, `nyblnet/bento` (MIT), é um monorepo de apps de arquivo único. O Bento
Slides é um deck num `.bento.html` só: o runtime vai comprimido dentro do arquivo,
e o documento é um JSON num bloco `#bento-doc`. O próprio repositório publica a
skill de autoria em `plugins/bento-slides/skills/bento-slides/SKILL.md`, um arquivo
só. Ela baixa o app vazio de `bento.page` quando não há deck, manda ler o
`agents.md` de lá antes de escrever, mapeia o material para o recurso certo —
gráfico, tabela, morph, slide de estado, ken-burns — e manda abrir e olhar cada
slide antes de dar por pronto.

## Decisão

**A skill entra vendorizada como `anvil-slides`, só com o `rename`.**

- **Só o `rename`.** O `name:` ganha o nome do anvil; a `description` e o corpo
  ficam verbatim.
- **Sem `docs-remap`.** O deck é um `.bento.html` com o nome do assunto, na pasta
  de trabalho, e não um documento do projeto em `docs/`. O anvil só impõe onde o
  arquivo fica dentro de `docs/`, e aqui não há nada a impor.
- **Sem `iron-card`.** A skill não grava em `docs/`.
- **Sem `drop-promo`.** O `bento.page` não é divulgação: é de onde sai o app e o
  esquema que a skill precisa para funcionar.
- **Com `VENDOR.md`.** O `SKILL.md` não declara licença no frontmatter, e o
  `LICENSE` fica na raiz do monorepo, fora do caminho de origem.
- **O roteador `anvil-ui` manda para ela** o pedido de apresentação, antes da
  tabela de métodos e sem renumerá-la: deck não é página, e nem o hallmark nem o
  taste constroem slides. Página web que apresenta algo continua na tabela.

## Alternativas descartadas

- **Continuar com a `bento-slides` global.** Sem pin e sem merge 3-way, e só
  funciona na máquina de quem a instalou.
- **Escrever uma skill autoral de slides.** O anvil curadoriza; a do próprio autor
  do formato acompanha o formato quando ele muda.

## Consequências

**A favor.** O anvil ganha apresentação com o esquema e as receitas do autor do
formato, e a skill ressincroniza pelo pin.

**Contra.** A skill depende da rede: o app e o `agents.md` vêm de `bento.page` a
cada deck novo. O submodule traz o monorepo inteiro para vendorizar um arquivo. Quem
tem a `bento-slides` instalada à parte passa a ver a skill duas vezes, com os dois
nomes, até remover a global.
