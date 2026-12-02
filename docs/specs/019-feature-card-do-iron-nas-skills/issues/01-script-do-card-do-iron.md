# 01: O `anvil-docs` ganha o script que chama o card do Iron

**What to build:** Uma skill do anvil roda o script novo do `anvil-docs` com o caminho de um documento de `docs/`, da raiz do projeto. Num projeto com `.iron/`, o script acha o `iron-card.mjs` do Iron (`$IRON_STATE`, senão `~/.iron-workspace`, na pasta `bin/`), roda pelo `node` do `PATH` e repassa a linha que ele imprime. Sem `.iron/`, não faz nada e não diz nada. Sem o script do Iron, sem `node`, com erro do script ou com argumento faltando, imprime uma linha dizendo que o card não foi criado e que o Importar do Iron cobre depois. Sai 0 em todos os casos: nunca falha a skill. O contrato consumido é o do ADR 0009 do Iron. O teste do script entra no comando de verificação do `.claude/rules/anvil.md`, com o custo medido.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Sem `.iron/`, o script sai 0 sem imprimir nada e sem chamar o `iron-card.mjs`
- [ ] Com `.iron/` e `IRON_STATE`, ele chama o `iron-card.mjs` dessa pasta com a pasta do projeto e o documento, e repassa a linha JSON; sem `IRON_STATE`, usa `~/.iron-workspace` do HOME
- [ ] Sem o `iron-card.mjs` ou sem `node`, sai 0 com a linha de "card não criado"; com o script saindo 1, sai 0 com a mensagem dele; sem argumento, sai 0
- [ ] Teste em `node --test`, com um `iron-card.mjs` falso numa pasta de estado temporária e um projeto temporário com git
- [ ] O comando de verificação do `.claude/rules/anvil.md` roda o teste ao lado do `vendor-sync.sh verify`, com o custo medido e datado
- [ ] `bash .claude/skills/anvil-sync/scripts/vendor-sync.sh verify` sai 0
