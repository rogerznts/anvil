# ADR-0028 — A motion-design da LottieFiles entra vendorizada, sem o Creator MCP e com três correções

- Status: aceito
- Data: 2026-12-21
- Exceção nomeada ao [ADR-0001](./adr-0001-skills-vendorizadas-seguem-o-padrao-original.md), pelas regras `drop-promo` e `upstream-fix`
- Revê em parte o [ADR-0022](./adr-0022-ui-so-com-hallmark-e-taste.md): os métodos continuam dois, e o roteador ganha uma linha para o pedido que é só de movimento
- Complementado pelo [ADR-0029](./adr-0029-gsap-skills-como-camada-de-codigo-do-motion.md): as `anvil-gsap-*` escrevem o código quando a animação é em GSAP

## Contexto

O anvil não tinha guia para animar uma interface que já existe. As regras de
motion do hallmark e do taste valem para os builds deles, e o `anvil-cognitive-ux`
só dá princípios gerais.

A LottieFiles publica, sob MIT, a `motion-design`: 18 arquivos Markdown de duração,
easing, coreografia e estados de feedback, para qualquer stack de animação. Três
pontos impedem a cópia literal:

- ela manda sugerir o Creator MCP, servidor remoto do autor, e o arquivo que trata
  dele reprova no `verify`;
- ela se contradiz em dois pontos, o limite do stagger e a camada ambient, e deixa a
  regra de `prefers-reduced-motion` fora do `SKILL.md`;
- ela aceita overshoot, parallax e camada ambient, que o hallmark e o taste proíbem
  ou limitam.

## Decisão

**A `motion-design` entra vendorizada como `anvil-motion-design`, skill própria ao
lado do `anvil-ui`.**

- **Sem o Creator MCP.** O `strip` deixa fora o `reference/export-and-render.md`, e
  a regra nova `drop-promo` tira do `SKILL.md` a seção e a linha que apontam para ele.
- **Com três correções**, pela regra nova `upstream-fix`: o `prefers-reduced-motion`
  vira regra CRITICAL no `SKILL.md`, o stagger "Dramatic" fica abaixo de 500ms, e a
  camada ambient é opcional em todos os arquivos. A lista fica no `ADAPT-RULES.md`,
  e correção fora dela continua proibida.
- **O roteador a escolhe só para movimento** em interface existente, sem mudar
  layout nem visual. Num projeto com `.hallmark/` ou `.taste-skill/`, o movimento é
  do método que construiu.

## Alternativas descartadas

- **Pôr o conteúdo dentro do `anvil-ui`.** O roteador é autoral e só despacha;
  material vendorizado ali perderia o pin e o merge 3-way.
- **Tratá-la como terceiro método.** Ela não constrói interface, e rodar junto de um
  dos dois daria instrução contraditória.
- **Só reportar as falhas no upstream**, como o catálogo mandava. O operador decidiu
  corrigir na cópia: até o upstream responder, o agente receberia ordens opostas.

## Consequências

**A favor.** Animar um app existente passa a ter guia, com acessibilidade na porta
de entrada, e nenhum projeto recebe divulgação de serviço de terceiro.

**Contra.** O catálogo ganha duas regras, e um merge que mexa nesses trechos pede
julgamento à mão. A `description` fica verbatim e é ampla, "any motion work": a
skill pode disparar sozinha durante um build do hallmark ou do taste chamado sem o
roteador, que só reduz esse risco.
