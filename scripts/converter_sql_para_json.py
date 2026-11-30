import json
import re
import sys
from collections import defaultdict
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SCRIPT_SQL = RAIZ / "Script_Pokedex.sql"
DESTINO = RAIZ / "backend" / "src" / "main" / "resources" / "data"

PADRAO_INSERT = re.compile(
    r"INSERT INTO\s+(\w+)\s*\(([^)]*)\)\s*VALUES\s*(.*?);",
    re.IGNORECASE | re.DOTALL,
)
PADRAO_TUPLA = re.compile(r"\(([^()]*)\)")
PADRAO_VALOR = re.compile(r"'((?:[^']|'')*)'|(-?\d+)")


def ler_valores(tupla):
    valores = []
    for texto, numero in PADRAO_VALOR.findall(tupla):
        valores.append(int(numero) if numero else texto.replace("''", "'"))
    return valores


def ler_tabelas(sql):
    tabelas = {}
    for tabela, colunas, corpo in PADRAO_INSERT.findall(sql):
        nomes = [c.strip().strip("`") for c in colunas.split(",")]
        linhas = [dict(zip(nomes, ler_valores(t))) for t in PADRAO_TUPLA.findall(corpo)]
        tabelas.setdefault(tabela, []).extend(linhas)
    return tabelas


def converter(tabelas):
    tipos = sorted(
        ({"id": t["ID_Type"], "name": t["Type"]} for t in tabelas["Types"]),
        key=lambda t: t["id"],
    )
    nome_do_tipo = {t["id"]: t["name"] for t in tipos}

    tipos_por_pokemon = defaultdict(list)
    for rel in tabelas["Rel_Pokemon_Type"]:
        nome = nome_do_tipo[rel["ID_Type"]]
        if nome not in tipos_por_pokemon[rel["ID_Pokemon"]]:
            tipos_por_pokemon[rel["ID_Pokemon"]].append(nome)

    pokemons = [
        {
            "id": p["ID_Pokemon"],
            "name": p["Pokemon"],
            "hp": p["HP"],
            "attack": p["Attack"],
            "defense": p["Defense"],
            "specialAttack": p["Special_Attack"],
            "specialDefense": p["Special_Defense"],
            "speed": p["Speed"],
            "types": tipos_por_pokemon.get(p["ID_Pokemon"], []),
        }
        for p in sorted(tabelas["Pokemon"], key=lambda p: p["ID_Pokemon"])
    ]

    time_por_treinador = defaultdict(list)
    for rel in tabelas["Rel_Trainer_Pokemon"]:
        time_por_treinador[rel["ID_Trainer"]].append(rel["ID_Pokemon"])

    treinadores = [
        {
            "id": t["ID_Trainer"],
            "name": t["Trainer"],
            "badges": t["Badges"],
            "pokemonIds": time_por_treinador.get(t["ID_Trainer"], []),
        }
        for t in sorted(tabelas["Trainers"], key=lambda t: t["ID_Trainer"])
    ]

    return pokemons, tipos, treinadores


def salvar(nome, dados):
    caminho = DESTINO / nome
    caminho.write_text(json.dumps(dados, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{caminho.relative_to(RAIZ)}: {len(dados)} documentos")


def main():
    origem = Path(sys.argv[1]) if len(sys.argv) > 1 else SCRIPT_SQL
    tabelas = ler_tabelas(origem.read_text(encoding="utf-8"))
    pokemons, tipos, treinadores = converter(tabelas)
    DESTINO.mkdir(parents=True, exist_ok=True)
    salvar("pokemons.json", pokemons)
    salvar("types.json", tipos)
    salvar("trainers.json", treinadores)


if __name__ == "__main__":
    main()
