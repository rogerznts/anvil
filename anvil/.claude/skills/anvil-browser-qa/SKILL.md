---
name: anvil-browser-qa
description: Cria uma checklist de QA no navegador e conduz a execução com o usuário ou autonomamente.
argument-hint: "spec, ticket, PR ou funcionalidade"
---

# QA de browser

Transforme uma implementação concluída numa checklist executável e, depois de salvá-la, ofereça condução assistida ou execução autônoma. Durante o QA, registre defeitos; não altere a implementação testada.

Numa spec, a checklist é a **única lista de verificação** dela e o mapa da funcionalidade: cada verificação da spec atualiza a mesma lista, e ela vai junto quando a spec é arquivada. Quem conduz a spec chama esta skill na verificação no app do fim da spec, na ordem que a seção *Quando rodar a suíte* de `docs/agents/verification.md` dá; o que muda nessa chamada está em "Chamada por quem conduz", no fim.

## 1. Delimite

Use os argumentos como alvo. Leia o menor conjunto que revele o comportamento entregue: spec, tickets resolvidos, fluxo de UI e diff. Se houver mais de uma implementação candidata, apresente um menu curto antes de seguir.

Cada caso deve proteger um comportamento observável contra uma falha plausível. Cubra somente o que se aplica: jornada principal, validação e erro, permissões, persistência ou recarga, navegação, integração e regressão adjacente. Não preencha categorias só para aumentar a checklist.

## 2. Salve a checklist

Siga a convenção de QA do repositório. Na árvore do anvil:

- mudança ativa: `docs/specs/{id}/qa/browser-checklist.md`;
- sem spec ativa: `docs/qa/{slug}-browser-checklist.md`.

**A checklist já existe → atualize a mesma**, nunca abra outra ao lado. Leia os casos que ela tem e, contra o comportamento entregue agora:

- acrescente, em `## Casos`, os casos que faltam, com o próximo número livre de `BQA-<n>`;
- nos casos que vão rodar de novo — os novos, os que o diff desde a última execução afeta e os que não passaram —, volte `**Resultado:**` e `**Evidência:**` a `pendente`;
- os demais ficam como estão, com o resultado e a evidência que já têm;
- volte o `**Status:**` do cabeçalho a `pendente` e atualize `**Origem:**` se ela mudou; o `**Método:**` fica, salvo pedido de troca, como no passo 5.

Não renumere, não reescreva nem apague caso existente: o id é a referência dele no histórico da spec.

Checklist nova usa este formato:

```markdown
# QA de browser — <funcionalidade>

**Origem:** <spec, tickets, PR ou diff>
**Ambiente:** <URL ou a definir>
**Status:** pendente
**Modo:** a definir
**Método:** do perfil

## Pré-condições

- <estado, conta, dados e permissões necessários>

## Casos

### BQA-01 — <resultado observável>

- **Prioridade:** bloqueante | exploratório
- **Risco:** <falha que este caso detecta>
- **Passos:**
  1. <ação do usuário>
- **Esperado:** <estado observável>
- **Resultado:** pendente
- **Evidência:** pendente

## Resultado

<preenchido durante a execução>
```

O formato é contrato com o card da spec no Iron: o `**Status:**` do cabeçalho (`pendente`, `em andamento`, `concluído`), os casos `### <id> — <título>` dentro de `## Casos` e a linha `- **Resultado:**` de cada um, com `pendente`, `passou`, `falhou` ou `bloqueado`. Não mude esses nomes nem esses valores.

Gravada a checklist, rode da raiz do projeto o script do card do Iron com o caminho dela:

```bash
bash ~/.claude/skills/anvil-docs/scripts/iron-card.sh <caminho da checklist>
```

Num projeto aberto no Iron, a checklist ganha o seu card no Workspace. Sem `.iron/` o script não diz nada, e uma falha dele nunca interrompe a QA. A linha que ele imprimir vai junto com o caminho da checklist, no passo 3; sem linha impressa, você informa o caminho sem mencionar o card, o Iron nem o script.

## 3. Escolha o modo

Depois de escrever o arquivo, informe seu caminho, com a linha do script do card do Iron se ele imprimiu uma, e apresente um único menu. Chamada por quem conduz a spec, não há menu: o modo é **Assumir os testes**. O menu:

1. **Acompanhar passo a passo** — o usuário opera o navegador; apresente um caso por vez, peça o observado e atualize resultado e evidência antes de avançar.
2. **Assumir os testes** — controle o navegador, execute os casos e atualize o documento. Recomende esta opção quando houver um navegador controlável e o fluxo não exigir efeitos destrutivos; nos demais casos, recomende acompanhamento.

Não execute nenhum caso antes da escolha.

## 4. Execução assistida

Ao começar, marque `**Status:** em andamento`. Apresente somente o próximo caso pendente, com pré-condição, passos e resultado esperado. Aceite relato ou imagem do usuário como evidência, esclareça divergências e registre imediatamente `passou`, `falhou` ou `bloqueado`. Ao terminar, marque `**Status:** concluído`, preencha o resumo e mostre o caminho do documento.

## 5. Execução autônoma

Rode só os casos com `**Resultado:** pendente`. Ao começar, marque `**Status:** em andamento`.

### Método

O método de operar o app e o jeito de rodá-lo moram na seção `## Verificação no app` de `docs/agents/verification.md`. O que cada campo e cada método quer dizer está nessa seção do template, `~/.claude/skills/anvil-docs/templates/verification-anvil.md`.

Leia antes a linha `**Método:**` da checklist: com `harness` ou `browser-omp`, é o método da spec, e vale antes do perfil. Quem conduz pede outro método para a spec → grave-o nessa linha, use-o e deixe o perfil como está. Com `do perfil`, ou sem a linha, leia a seção do perfil:

- **Sem a seção** → descubra no repositório o que os campos da seção do template pedem e acrescente a seção ao perfil com o que achou, no formato do template, sem tocar nas outras seções. Siga como em "sem método".
- **Sem método** (`método:` vazio) → pergunte qual usar, oferecendo os dois do template: o harness do projeto, nomeando o que achou dele, e o `browser` do OMP. Grave a resposta no `método:` e siga.
- **Com método** → use-o.

Campo da seção que não diz o que fazer se descobre no repositório antes de perguntar, e o que se descobriu se grava no campo.

### Execução

Suba o app como a seção diz e confira que subiu antes do primeiro caso.

- **`harness`:** cada caso roda pelo harness, com o comando que o campo `operar:` dá. A evidência é a que o campo `provar:` diz — relatório, trace ou screenshot do harness — com o caminho registrado no caso.
- **`browser-omp`:** observe antes de agir, verifique o estado depois e mostre no terminal um screenshot do resultado de cada caso, além do estado de qualquer falha. Sem o `browser` do OMP na sessão, use a integração semântica do host, como Chrome for Claude, browser do Codex, Chrome DevTools/CDP ou relay: leia a skill correspondente, preserve a sessão autenticada quando necessário e diga a troca. Sem nenhum deles, peça autorização antes de usar ou instalar Playwright.

Percorra o fluxo como usuário: ações reais de navegação e formulário, sem atalhos por DOM ou requisições internas. Reobserve após navegação ou renderização. Salve evidências ao lado da checklist em `evidence/BQA-<n>.png` quando o controlador permitir e registre o caminho; caso contrário, registre que o screenshot foi exibido na sessão.

Use uma sessão já autenticada ou peça ao usuário que autentique; nunca copie credenciais para o documento. Peça autorização antes de pagamento, exclusão, envio externo ou outro efeito irreversível. Uma falha não autoriza corrigir o produto: capture o estado, registre o defeito e continue os casos independentes.

Conclua quando cada caso tiver resultado e evidência, o resumo trouxer totais e bloqueios, o `**Status:**` estiver em `concluído` e os screenshots finais tiverem sido mostrados. Limpe como a seção diz e feche apenas as sessões de navegador abertas pela própria execução.

## Chamada por quem conduz

Quem conduz a spec chama esta skill com a spec como alvo, na verificação no app do fim da spec. Nessa chamada:

- a checklist da spec é atualizada, ou criada se ainda não existe, como no passo 2;
- o modo é **Assumir os testes**, sem menu, pelo método do passo 5;
- o que pede autorização no passo 5 — efeito irreversível, Playwright, autenticação — continua pedindo ao usuário.

Ao terminar, devolva a quem conduz o caminho da checklist e a lista dos casos com `falhou`: o id, o título, o esperado, o observado e o caminho da evidência de cada um. Cada caso da lista vira P1 para um implementer novo. Caso `bloqueado` vai na lista à parte, com o motivo: não é defeito provado, e quem conduz decide com o usuário. Sem caso `falhou` nem `bloqueado`, diga que a checklist passou inteira.
