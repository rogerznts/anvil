#!/usr/bin/env python3
"""iron-card-check.py — acusa a skill que grava em docs/ sem chamar o card do Iron.

    python3 iron-card-check.py [--skills DIR] [--manifest ARQ] [--exceptions ARQ]

Sem argumento, lê as skills do payload, anvil/.claude/skills, o manifesto,
anvil-skills.yaml, e a lista de exceções ao lado deste script,
iron-card-exceptions.txt. As skills da camada omp, em
<skills>/anvil-update/.omp-layer/skills/<nome>/, contam como skills próprias, e
não como arquivos do anvil-update.

Gravação é a união de duas fontes:

  - toda menção a um caminho sob docs/ num .md de uma skill. Ela conta como
    chamada quando o MESMO arquivo traz a chamada do script,
    skills/anvil-docs/scripts/iron-card.sh: o passo mora no ponto da gravação,
    e a chamada noutro arquivo da skill não cobre a menção;
  - toda skill com iron-card no adapt: do manifesto, que grava pelo perfil do
    tracker sem nomear o caminho. Ela conta como chamada quando algum .md da
    skill traz a chamada.

A menção que não é gravação nem move — leitura, docs/agents/, docs/index.md,
edição de documento que já existe ou formato num arquivo de referência que a
skill só lê — fica na lista de exceções. Uma por linha, três campos separados
por espaço: o escopo, o caminho como aparece no texto e o motivo, que é o resto
da linha. O escopo <skill> vale para a skill inteira; <skill>/<arquivo>, com o
arquivo relativo à skill, vale só para as menções daquele arquivo. Linha em
branco e linha que começa com # são ignoradas:

    anvil-tdd  docs/architecture/glossary.md  leitura do glossário
    anvil-domain-modeling/ADR-FORMAT.md  docs/architecture/adr/  formato: arquivo de referência que a skill só lê

Sai 0 quando toda gravação tem a chamada. Senão, sai 1 e imprime uma linha por
falta:

    sem chamada: <skill>/<arquivo> <caminho>
    sem chamada: <skill> (iron-card no adapt: do manifesto)
    exceção sem menção: <escopo> <caminho> (linha <N>)
    exceção em arquivo com chamada: <escopo> <caminho> (linha <N>)

As duas últimas acusam a exceção que não casa com nenhuma menção do escopo e a
que só casa com menções de arquivos que já trazem a chamada, onde ela não
isenta nada, para a lista não apodrecer. Sai 2 em erro de uso ou exceção sem os
três campos.
"""

import argparse
import os
import re
import sys

import yaml

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
OMP_LAYER = os.path.join("anvil-update", ".omp-layer", "skills")
CALL = "skills/anvil-docs/scripts/iron-card.sh"
# Um caminho sob docs/: não pode vir colado a palavra, ponto, barra ou URL
# (src/*/docs/adr, https://x.com/docs/...). Pontuação no fim e o ** do negrito
# saem.
MENTION = re.compile(r"(?<![\w./~:@-])docs/[^\s`'\"()\[\],;|]+")


def die(msg):
    print(f"erro: {msg}", file=sys.stderr)
    sys.exit(2)


def skill_files(skills):
    """(skill, arquivo relativo à skill, caminho absoluto) de cada .md."""
    omp = os.path.join(skills, OMP_LAYER)
    roots = [(name, os.path.join(skills, name)) for name in sorted(os.listdir(skills))]
    if os.path.isdir(omp):
        roots += [(name, os.path.join(omp, name)) for name in sorted(os.listdir(omp))]
    for name, base in roots:
        for dirpath, dirnames, filenames in os.walk(base):
            # A camada omp é lida como skills próprias, acima; o resto dela
            # (rules/, hooks/) continua sendo do anvil-update.
            dirnames[:] = sorted(d for d in dirnames if os.path.join(dirpath, d) != omp)
            for f in sorted(filenames):
                if f.endswith(".md"):
                    full = os.path.join(dirpath, f)
                    yield name, os.path.relpath(full, base).replace(os.sep, "/"), full


def read_exceptions(path):
    out = []
    with open(path, encoding="utf-8") as fh:
        for n, line in enumerate(fh, 1):
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            fields = line.split(None, 2)
            if len(fields) < 3:
                die(f"{path}, linha {n}: a exceção precisa de escopo, caminho e motivo")
            skill, _, rel = fields[0].partition("/")
            out.append((fields[0], skill, rel or None, fields[1], n))
    return out


def iron_card_skills(path):
    with open(path, encoding="utf-8") as fh:
        manifest = yaml.safe_load(fh) or {}
    return sorted(s["name"] for s in manifest.get("skills") or [] if "iron-card" in (s.get("adapt") or []))


def main():
    ap = argparse.ArgumentParser(description="Acusa a skill que grava em docs/ sem chamar o card do Iron.")
    ap.add_argument("--skills", default=os.path.join(ROOT, "anvil", ".claude", "skills"))
    ap.add_argument("--manifest", default=os.path.join(ROOT, "anvil-skills.yaml"))
    ap.add_argument("--exceptions", default=os.path.join(HERE, "iron-card-exceptions.txt"))
    args = ap.parse_args()
    for p in (args.skills, args.manifest, args.exceptions):
        if not os.path.exists(p):
            die(f"não encontrado: {p}")

    exceptions = read_exceptions(args.exceptions)
    excepted = {(skill, rel, p) for _, skill, rel, p, _ in exceptions}

    mentions = []  # (skill, arquivo, caminho, o arquivo traz a chamada)
    calling = set()  # skills com a chamada em algum .md
    reports = []
    for skill, rel, full in skill_files(args.skills):
        with open(full, encoding="utf-8") as fh:
            text = fh.read()
        has_call = CALL in text
        if has_call:
            calling.add(skill)
        seen = set()
        for m in MENTION.finditer(text):
            p = m.group(0).rstrip(".:*")
            if p == "docs/" or p in seen:
                continue
            seen.add(p)
            mentions.append((skill, rel, p, has_call))
            if not has_call and (skill, None, p) not in excepted and (skill, rel, p) not in excepted:
                reports.append(f"sem chamada: {skill}/{rel} {p}")

    for skill in iron_card_skills(args.manifest):
        # Sem nenhum .md com a chamada, ausente do payload inclusive.
        if skill not in calling:
            reports.append(f"sem chamada: {skill} (iron-card no adapt: do manifesto)")

    for scope, skill, rel, p, n in exceptions:
        hits = [call for s, r, q, call in mentions if s == skill and q == p and rel in (None, r)]
        if not hits:
            reports.append(f"exceção sem menção: {scope} {p} (linha {n})")
        elif all(hits):
            reports.append(f"exceção em arquivo com chamada: {scope} {p} (linha {n})")

    for line in reports:
        print(line)
    sys.exit(1 if reports else 0)


if __name__ == "__main__":
    main()
