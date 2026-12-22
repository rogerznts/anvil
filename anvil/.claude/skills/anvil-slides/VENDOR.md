# Proveniência

Tudo nesta pasta, menos este arquivo, é **cópia vendorizada** de um projeto
upstream. Não edite como se fosse conteúdo do anvil.

## Upstream

| | |
|---|---|
| Projeto | [nyblnet/bento](https://github.com/nyblnet/bento) — apps de arquivo único, entre eles o Bento Slides |
| Autor | The Bento authors |
| Caminho de origem | `plugins/bento-slides/skills/bento-slides/` |
| Pin de referência | `2fffc69df1bbd25415813eef452e0ec7d082498f` |
| Submodule | `references/bento` |
| Licença | MIT, texto abaixo |

O pin desta tabela é o da primeira cópia. O pin vigente, base do merge 3-way, é o
do `anvil-skills.yaml`.

Do monorepo vem só o `SKILL.md` da skill. O `LICENSE` da raiz do upstream fica de
fora, por estar fora do caminho de origem; o texto da licença está reproduzido
abaixo.

## Adaptação

**Só o `rename`.** O `name:` do frontmatter, de `bento-slides` para
`anvil-slides`. A `description` e o corpo ficam verbatim, inclusive o download do
app em `bento.page` e a leitura do `agents.md` de lá, que a skill pede antes de
escrever um deck (ADR-0030 do anvil).

## Ressincronizar

Pelo `/anvil-sync`, que usa o pin do manifesto como base do merge 3-way. Achou erro
no conteúdo? Reporte no upstream: a correção volta no próximo sync.

## Licença

```
MIT License

Copyright (c) 2026 The Bento authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
