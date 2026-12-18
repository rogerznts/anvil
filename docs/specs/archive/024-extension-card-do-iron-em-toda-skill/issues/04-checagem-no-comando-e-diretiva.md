# 04: Checagem no comando de verificação e diretiva "Card do Iron" encolhida

**What to build:** com toda skill já chamando o script, a checagem do ticket 01 passa a rodar sobre as skills do payload no comando de verificação do `.claude/rules/anvil.md`, que é o CI do anvil, e sai 0 nele. A seção "Card do Iron" das diretivas (`claude_boot.md`) perde a lista de skills e momentos e o parágrafo do `anvil-to-tickets` fora da lista. Ela fica só com quem chama (a sessão principal, ou ela ao receber o caminho de um subagente) e com a regra da linha impressa, e aponta que cada skill traz a própria chamada, guardada pela checagem. Spec: 024, Implementation Decisions ("A checagem", "O CI do anvil" e "A diretiva 'Card do Iron' encolhe").

**Blocked by:** 02, 03

**Status:** resolved

- [x] A checagem sobre as skills do payload sai `0`
- [x] A checagem entra no comando de verificação do `.claude/rules/anvil.md`, com o custo medido no mesmo commit
- [x] A seção "Card do Iron" do `claude_boot.md` não tem mais a lista de skills nem o parágrafo do `anvil-to-tickets`, e mantém quem chama e a regra da linha impressa
- [x] A seção aponta que cada skill traz a própria chamada e que a checagem a guarda
- [x] O comando de verificação do `.claude/rules/anvil.md` sai `0`

## Comments

- Checagem sobre o payload: `python3 .claude/skills/anvil-sync/scripts/iron-card-check.py` sai `0` sem listar nada.
- Comando de verificação: a checagem entra como quarto comando, e os quatro vão encadeados por `&&`, porque o `gate.sh` roda o bloco com `bash -c` sem `set -e` e só o último código contaria (`bash -c $'(exit 7)\ntrue'` sai `0`). A cópia no `project.md` acompanha. O `gate.sh` extrai o bloco tal como escrito (mesmo `awk`, conferido).
- Custo medido em 2026-12-18 (macOS, 12 CPUs): 11s o `vendor-sync.sh verify`, 25s o `node --test` do `anvil-docs`, <1s o do `anvil-sync`, <1s a checagem, 38s o bloco; o bloco sai `0`.
- Falha induzida, temporária e desfeita, pelo `gate.sh run`: cada uma das quatro linhas trocada por `(exit 7)` deixa o gate vermelho com `7`; uma menção nova a `docs/` sem chamada num `SKILL.md` deixa o gate vermelho com `1`, acusada pela checagem.
- Diretiva: a seção "Card do Iron" perde a lista, o bloco do comando e o parágrafo do `anvil-to-tickets`; fica com quem chama (a sessão principal, ou ela ao receber o caminho do subagente), a regra da linha impressa e o apontamento para a chamada em cada skill, guardada pela `iron-card-check.py`. Sem a chamada no `claude_boot.md`, o `docs/index.md` da regra de idioma passou a ser acusado e entrou como exceção do `anvil-boot`; o `docs/agents/verification.md` já tinha exceção.
- Outras cópias da lista: nenhuma no `README.md`, no `overview.md`, no glossário, nos perfis de `docs/agents/` nem na camada omp; o `reset-install.sh` e o `dev-link.sh` geram as diretivas do próprio `claude_boot.md`, e nenhum teste compara o texto da seção.
