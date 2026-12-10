"""Gera a base JSON e os arquivos estáticos do site Consulta CEMA para Cloudflare Pages."""
import collections
import json
import os
import shutil
import sys

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(BASE_DIR, "construir"))

from dados import carregar  # noqa: E402
from montar_dados import AVISOS_POR_CODIGO  # noqa: E402
from nomenclatura import FORA_DA_TUSS, descricao_amb92, nome_tuss  # noqa: E402

ORIGEM_XLSX = os.path.join(BASE_DIR, "origem", "CEMA_drive_atual.xlsx")
WEB_DIR = os.path.dirname(os.path.abspath(__file__))
DIST_DIR = os.path.join(WEB_DIR, "dist")

ALERTAS_CONTRATO = {
    "40901521": (
        "Atenção: aparece 2x nas abas de Belém e SBC — uma sem ressalva e outra restringindo "
        "'contratada para atendimentos de Urgência e Emergência, exceto atendimentos eletivos'. "
        "Confirmar com a supervisão quando o pedido for eletivo."
    ),
    "40201280": (
        "Possível troca de código na planilha original: consta como 'Vídeo Faringo Laringoscopia "
        "com Endoscópio Rígido', mas o código TUSS oficial desse exame é 40201260. Confira o pedido médico."
    ),
    "40201252": (
        "Possível divergência de descrição nas abas da unidade: na parte superior aparece como "
        "'Vídeo-Endoscopia Naso-sinusal com Endoscópio Flexível' (que na TUSS é 40201210), enquanto "
        "na TUSS 40201252 é 'Videofaringolaringoscopia com endoscópio flexível'."
    ),
    "40201260": (
        "Confira com atenção: na planilha original há referência cruzada com 40201280."
    ),
    "40201210": (
        "Confira com atenção: na parte superior das abas das unidades, a descrição deste exame "
        "aparece associada ao código 40201252."
    ),
    "30501455": (
        "Na linha 75 de Belém aparece em pacote junto com Turbinectomia, enquanto o código de "
        "turbinectomia usado no restante da aba e no De-Para é 30501458."
    ),
    "50000616": (
        "Em Belém este código aparece 2x com nomes diferentes: 'Mapeamento de Implante Coclear' "
        "e 'Sessão Individual Ambulatorial de Fonoaudiologia'. Confira o pedido médico."
    ),
    "98903090": "Código próprio do contrato (fora do padrão TUSS ANS de 8 dígitos iniciados em 1–5).",
    "90103065": "Código próprio do contrato (fora do padrão TUSS ANS de 8 dígitos iniciados em 1–5).",
}


def gerar_dados_json(origem: str = ORIGEM_XLSX) -> dict:
    dados = carregar(origem)

    belem_por_cod = collections.defaultdict(list)
    for item in dados.belem:
        belem_por_cod[item.codigo].append({
            "n": item.nome,
            "g": item.grupo,
            "m": item.mesmo_item,
        })

    sbc_por_cod = collections.defaultdict(list)
    for item in dados.sbc:
        sbc_por_cod[item.codigo].append({
            "n": item.nome,
            "g": item.grupo,
            "m": item.mesmo_item,
        })

    depara_por_cod = collections.defaultdict(list)
    for linha in dados.depara:
        depara_por_cod[linha.tuss].append(linha)

    livro_por_cod = {l[4]: descricao_amb92(l) for l in dados.livro if l[4]}

    todos_codigos = sorted(set(depara_por_cod) | set(belem_por_cod) | set(sbc_por_cod))
    registros = {}

    for cod in todos_codigos:
        linhas_dp = depara_por_cod.get(cod, [])
        nome = linhas_dp[0].nome if linhas_dp else nome_tuss(cod)
        if nome == FORA_DA_TUSS and (cod in belem_por_cod or cod in sbc_por_cod):
            nome = FORA_DA_TUSS

        ambs = []
        for l in linhas_dp:
            if not l.amb:
                continue
            ambs.append({
                "c": l.amb,
                "d": livro_por_cod.get(l.amb, "(Não consta no Livro AMB 92 — encaminhar à supervisão)"),
                "l": bool(l.no_livro),
            })

        avisos = []
        if cod in AVISOS_POR_CODIGO:
            avisos.append(AVISOS_POR_CODIGO[cod])
        if cod in ALERTAS_CONTRATO:
            avisos.append(ALERTAS_CONTRATO[cod])

        reg = {"n": nome}
        if cod in belem_por_cod:
            reg["b"] = belem_por_cod[cod]
        if cod in sbc_por_cod:
            reg["s"] = sbc_por_cod[cod]
        if ambs:
            reg["a"] = ambs
        if avisos:
            reg["v"] = " ".join(avisos)
        registros[cod] = reg

    return {
        "meta": {
            "total_tuss": len(registros),
            "total_belem": len(belem_por_cod),
            "total_sbc": len(sbc_por_cod),
            "total_livro": len(dados.livro),
            "fonte": "CEMA_drive_atual.xlsx + TUSS ANS",
        },
        "codigos": registros,
    }


def build():
    os.makedirs(DIST_DIR, exist_ok=True)
    payload = gerar_dados_json()
    for fname in ("index.html", "styles.css", "app.js"):
        src = os.path.join(WEB_DIR, fname)
        if os.path.exists(src):
            shutil.copy2(src, os.path.join(DIST_DIR, fname))

    data_path = os.path.join(DIST_DIR, "data.json")
    with open(data_path, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))

    headers_path = os.path.join(DIST_DIR, "_headers")
    with open(headers_path, "w", encoding="utf-8") as f:
        f.write(
            "/*\n"
            "  X-Robots-Tag: noindex, nofollow\n"
            "  X-Content-Type-Options: nosniff\n"
            "  X-Frame-Options: DENY\n"
            "  Referrer-Policy: no-referrer\n"
        )

    robots_path = os.path.join(DIST_DIR, "robots.txt")
    with open(robots_path, "w", encoding="utf-8") as f:
        f.write("User-agent: *\nDisallow: /\n")

    print(
        f"Build concluído em {DIST_DIR}: "
        f"{payload['meta']['total_tuss']} códigos TUSS, "
        f"{payload['meta']['total_belem']} em Belém, "
        f"{payload['meta']['total_sbc']} em SBC."
    )


if __name__ == "__main__":
    build()
