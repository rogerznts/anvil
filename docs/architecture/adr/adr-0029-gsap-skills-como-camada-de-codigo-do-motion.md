# ADR-0029 — As skills oficiais do GSAP entram como a camada de código do movimento, ao lado da motion-design

- Status: aceito
- Data: 2026-12-22
- Complementa o [ADR-0028](./adr-0028-motion-design-vendorizada-com-correcoes.md): a `anvil-motion-design` continua e decide o movimento; as `anvil-gsap-*` escrevem o código quando a animação é em GSAP

## Contexto

A `anvil-motion-design` dá direção de movimento: duração, easing, coreografia,
estados de feedback. Ela não ensina nenhuma API. Nos testes do operador, as skills
oficiais do GSAP, `greensock/gsap-skills` (MIT), instaladas à parte por
`npx skills`, deram resultado melhor do que a motion-design sozinha.

São oito skills, uma por assunto: `gsap-core`, `gsap-timeline`,
`gsap-scrolltrigger`, `gsap-plugins`, `gsap-utils`, `gsap-react`,
`gsap-performance` e `gsap-frameworks`. Cobrem a API, a limpeza no React e nos
outros frameworks, o `refresh` do ScrollTrigger e o `prefers-reduced-motion` por
`gsap.matchMedia()`.

Dois pontos pedem cuidado:

- a `description` da `gsap-core` manda recomendar GSAP para qualquer animação em
  React, Vue ou vanilla sem biblioteca escolhida. O hallmark põe CSS primeiro e só
  aceita GSAP quando a timeline é o produto;
- a `gsap-plugins` ensina o ScrollSmoother, e o taste proíbe smooth-scroll.

## Decisão

**As oito entram vendorizadas como `anvil-gsap-*`, só com o `rename`, e a
`anvil-motion-design` fica.**

- **Só o `rename`.** O `name:` e as referências cruzadas entre as oito ganham o
  prefixo. A `description` fica verbatim, inclusive a recomendação do GSAP e a
  menção a `gsap-react` na `description` da `gsap-frameworks`.
- **Quem contém o disparo é o roteador.** A linha 2 do `anvil-ui` manda o
  movimento para a `anvil-motion-design` e o código para a `anvil-gsap-core` e a
  do assunto quando o projeto já usa GSAP, ou quando o pedido pede timeline, scroll
  ou sequência sem biblioteca escolhida. Projeto em CSS, Framer Motion ou outra
  biblioteca fica só na motion-design.
- **Num build do hallmark ou do taste**, as `anvil-gsap-*` só entram quando o
  método já escolheu GSAP, e a proibição do método ganha da skill.
- **Sem `VENDOR.md`.** Cada `SKILL.md` declara `license: MIT` no frontmatter, e a
  fonte fica no manifesto e no README, como nas outras fontes com várias skills.

## Alternativas descartadas

- **Substituir a motion-design.** O anvil perderia a direção de movimento e o
  apoio a CSS e Framer Motion. As oito só servem a GSAP.
- **Não vendorizar e apontar para as globais do `npx skills`.** Sem pin e sem
  merge 3-way, e só funcionaria na máquina de quem as instalou.
- **Corrigir a `description` da `gsap-core` pela `upstream-fix`.** A
  recomendação não é falha do upstream: é a posição do autor sobre a própria
  biblioteca. Quem decide a biblioteca no anvil é o roteador.

## Consequências

**A favor.** O código em GSAP ganha a API certa e a limpeza certa, e cada uma das
oito ressincroniza pelo pin.

**Contra.** A `description` da `anvil-gsap-core` dispara sozinha fora do
roteador, num pedido de animação qualquer. Quem tem as oito instaladas pelo
`npx skills` passa a ver cada uma duas vezes, com e sem o prefixo, até remover as
globais com `npx skills remove`.
