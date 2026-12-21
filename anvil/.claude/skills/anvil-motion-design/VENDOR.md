# Proveniência

Tudo nesta pasta, menos este arquivo, é **cópia vendorizada** de um projeto
upstream. Não edite como se fosse conteúdo do anvil.

## Upstream

| | |
|---|---|
| Projeto | [LottieFiles/motion-design-skill](https://github.com/LottieFiles/motion-design-skill) — princípios de motion design para agentes |
| Autor | LottieFiles |
| Caminho de origem | `skills/motion-design/` |
| Pin de referência | `d77a9fc8cb371cab1ba5420df5bfd232cd14c9bb` |
| Submodule | `references/motion-design-skill` |
| Licença | MIT, texto abaixo |

O pin desta tabela é o da primeira cópia. O pin vigente, base do merge 3-way, é o
do `anvil-skills.yaml`.

## Adaptação

- **`rename`**: o `name:` do frontmatter, de `motion-design` para
  `anvil-motion-design`. A `description` fica verbatim.
- **`strip` e `drop-promo`**: sai a divulgação do Creator MCP, o serviço hospedado
  da LottieFiles — o arquivo `export-and-render.md`, a seção "Rendered File
  Exports" do `SKILL.md` e a linha dele na "File Reference".
- **`upstream-fix`**: três falhas do upstream corrigidas na cópia.
  1. O `prefers-reduced-motion` vira regra CRITICAL no `SKILL.md` e no checklist.
  2. O stagger "Dramatic" fica abaixo de 500ms, o limite geral da própria skill.
  3. A camada ambient é opcional em todos os arquivos; a obrigatória é a primary.

O texto de cada regra está no `ADAPT-RULES.md` do `anvil-sync`, e a decisão, no
ADR-0028 do anvil. As três falhas ainda não foram reportadas no upstream.

## Ressincronizar

Pelo `/anvil-sync`, que usa o pin do manifesto como base do merge 3-way. Se o
upstream corrigir uma das três falhas, a versão dele ganha.

## Licença do upstream

```text
MIT License

Copyright (c) 2025 LottieFiles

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
