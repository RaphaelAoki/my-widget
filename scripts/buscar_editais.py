"""
buscar_editais.py
Busca editais de segunda graduação e transferência em universidades configuradas.
Requer: pip install requests beautifulsoup4
"""

import json
import sys
import os
import re
from datetime import datetime

sys.stdout.reconfigure(encoding='utf-8')

try:
    import requests
    from bs4 import BeautifulSoup
except ImportError:
    print("ERRO: Dependências não instaladas.")
    print("Execute: pip install requests beautifulsoup4")
    sys.exit(1)

# ── Configuração ──────────────────────────────────────────────────────────────

ANO_ATUAL = str(datetime.now().year)

TERMOS_BUSCA = [
    "segunda graduação",
    "segunda graduacao",
    "2ª graduação",
    "2a graduacao",
    "transferência",
    "transferencia",
    "vagas remanescentes",
    "reopção",
    "reopcao",
    "reingresso",
]

TERMOS_EXCLUIR = [
    "técnico",
    "tecnico",
    "ensino médio",
    "ensino medio",
    "integrado",
    "concomitante",
    "subsequente",
]

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/120.0.0.0 Safari/537.36"
    )
}

# ── Funções auxiliares ────────────────────────────────────────────────────────

def contem_termo(texto, termos):
    texto_lower = texto.lower()
    return any(t in texto_lower for t in termos)


def extrair_ano(texto):
    anos = re.findall(r'\b(202\d|203\d)\b', texto)
    return anos[0] if anos else None


def e_resultado_valido(titulo, data_texto=""):
    texto_completo = (titulo + " " + data_texto).lower()

    if not contem_termo(titulo, TERMOS_BUSCA):
        return False

    if contem_termo(titulo, TERMOS_EXCLUIR):
        return False

    ano_encontrado = extrair_ano(texto_completo)
    if ano_encontrado and ano_encontrado != ANO_ATUAL:
        return False

    return True


def normalizar_link(link, dominio_base):
    if not link:
        return ""
    if link.startswith("javascript:"):
        return ""
    if link.startswith("http"):
        return link
    if dominio_base:
        return dominio_base.rstrip("/") + "/" + link.lstrip("/")
    return link


def build_url_pagina(config, pagina):
    """Monta a URL para a página N, respeitando os padrões de paginação do config."""
    base = config["url_noticias"]
    pattern = config.get("tipo_paginacao")

    if not pattern or pagina <= 1:
        return base

    incremento = config.get("incremento") or 1
    # Joomla usa offset (page-1)*incremento; demais usam número de página direto
    valor = str((pagina - 1) * incremento) if incremento > 1 else str(pagina)
    parte = pattern.replace("{pagina}", valor)

    if parte.startswith("?"):
        # Query string: ?param=valor
        return base + parte if "?" not in base else base + "&" + parte.lstrip("?")
    elif parte.startswith("/"):
        # Caminho absoluto: /page/2/ → append ao base sem trailing slash
        return base.rstrip("/") + parte
    else:
        # Caminho relativo: page/2/ → append ao base
        return base.rstrip("/") + "/" + parte


def extrair_data_de_elemento(elemento, seletor_data):
    if not elemento or not seletor_data:
        return ""
    try:
        data_el = elemento.select_one(seletor_data)
        if not data_el:
            return ""
        # Tenta atributo datetime ISO (ex: 2026-05-10)
        attr = data_el.get("datetime", "")
        if attr:
            m = re.match(r'(\d{4})-(\d{2})-(\d{2})', attr)
            if m:
                return f"{m.group(3)}/{m.group(2)}/{m.group(1)}"
        # Fallback: texto do elemento
        texto = data_el.get_text(strip=True)
        m = re.search(r'\d{2}/\d{2}/\d{2,4}', texto)
        if m:
            return m.group(0)
        return texto[:20] if texto else ""
    except Exception:
        return ""


# ── Scraper genérico ──────────────────────────────────────────────────────────

def scrape_generic(config):
    """
    Scraper orientado a config. Lê seletores CSS de config['html'] e monta
    paginação via tipo_paginacao + incremento. Cobre WordPress, Joomla e
    outros CMS com estrutura estática acessível via requests.
    """
    resultados = []
    html_cfg = config.get("html", {})

    dominio_base   = html_cfg.get("dominio_base", "")
    seletor_item   = html_cfg.get("seletor_item", "article")
    seletor_titulo = html_cfg.get("seletor_titulo", "h2 a")
    seletor_link   = html_cfg.get("seletor_link")   # None = item é o próprio link
    seletor_data   = html_cfg.get("seletor_data")
    max_paginas    = config.get("max_paginas", 3)

    for pagina in range(1, max_paginas + 1):
        url = build_url_pagina(config, pagina)

        try:
            resp = requests.get(url, headers=HEADERS, timeout=10)
            resp.raise_for_status()
        except Exception:
            continue

        soup = BeautifulSoup(resp.text, "html.parser")
        itens = soup.select(seletor_item)
        if not itens:
            break

        for item in itens:
            # Título
            titulo_el = item.select_one(seletor_titulo) if seletor_titulo else None
            if not titulo_el:
                continue
            titulo = titulo_el.get_text(strip=True)
            if not titulo:
                continue

            # Link: tenta seletor específico; se ausente ou não encontrado,
            # usa o próprio item quando for uma tag <a>
            link = ""
            if seletor_link:
                link_el = item.select_one(seletor_link)
                link = link_el.get("href", "") if link_el else ""
                if not link and item.name == "a":
                    link = item.get("href", "")
            elif item.name == "a":
                link = item.get("href", "")
            link = normalizar_link(link, dominio_base)

            # Data
            data = extrair_data_de_elemento(item, seletor_data)

            if e_resultado_valido(titulo, data):
                resultados.append({"titulo": titulo, "link": link, "data": data})

    return resultados


# ── Main ──────────────────────────────────────────────────────────────────────

def main():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    sites_path = os.path.join(script_dir, "sites.json")

    try:
        with open(sites_path, "r", encoding="utf-8") as f:
            sites = json.load(f)
    except FileNotFoundError:
        print("ERRO: Arquivo sites.json não encontrado na pasta scripts/")
        sys.exit(1)

    filtro = sys.argv[1].strip().lower() if len(sys.argv) > 1 and sys.argv[1].strip() else None
    if filtro:
        sites = [s for s in sites if filtro in s["nome"].lower()]
        if not sites:
            print(f"⚠️  Nenhuma universidade encontrada com o filtro: '{sys.argv[1]}'")
            return

    print(f"🔍 Buscando editais de Segunda Graduação e Transferência — {ANO_ATUAL}")
    if filtro:
        print(f"   Filtro: {sys.argv[1]}")
    print("=" * 60)

    total_encontrados = 0

    for site in sites:
        nome          = site["nome"]
        tipo_scraper  = site.get("tipo_scraper", "generic")
        nao_verificado = site.get("status") == "requer_revisao_manual"

        print(f"\n📌 {nome}")
        print("-" * 40)

        if tipo_scraper == "js_spa":
            print("  ⏭  Site requer JavaScript — scraper estático não suportado.")
            continue

        try:
            resultados = scrape_generic(site)
        except Exception as e:
            print(f"  Erro ao acessar {nome}: {e}")
            continue

        if not resultados:
            aviso = " [⚠ seletores não verificados]" if nao_verificado else ""
            print(f"  Nenhum edital encontrado para este ano.{aviso}")
        else:
            for r in resultados:
                data  = f"[{r['data']}] " if r["data"] else ""
                aviso = " [⚠ não verificado]" if nao_verificado else ""
                print(f"  ✅ {data}{r['titulo']}{aviso}")
                if r["link"]:
                    print(f"     🔗 {r['link']}")
            total_encontrados += len(resultados)

    print("\n" + "=" * 60)
    if total_encontrados == 0:
        print(f"Nenhum edital encontrado para {ANO_ATUAL}.")
    else:
        print(f"Total: {total_encontrados} edital(is) encontrado(s) para {ANO_ATUAL}.")


if __name__ == "__main__":
    main()
