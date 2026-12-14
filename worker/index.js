import { DATA } from "./index_data.js";

const DEFAULT_SECRET = "cema-gid-edge-hmac-2026-protect";
const TOKEN_TTL_MS = 20 * 60 * 1000;
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX = 150;

const rateBuckets = new Map();
let searchIndex = null;

function norm(s) {
  return String(s || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function matchesAllTokens(haystack, tokens) {
  for (let i = 0; i < tokens.length; i++) {
    if (!haystack.includes(tokens[i])) return false;
  }
  return true;
}

function getIndex() {
  if (searchIndex) return searchIndex;

  const faqById = new Map(DATA.faq.map((f) => [f.id, f]));
  const infBySlug = new Map(DATA.informativos.map((i) => [i.slug, i]));

  // Índice pré-normalizado por laboratório da Rede Credenciada
  const labsIndex = {};
  for (const [slug, lab] of Object.entries(DATA.labs)) {
    const byCode = new Map();
    const itemsNorm = lab.itens.map((it) => {
      if (!byCode.has(it.c)) byCode.set(it.c, []);
      byCode.get(it.c).push(it);
      const apoio = DATA.codigos[it.c];
      const sinTxt = apoio?.sin ? apoio.sin.map((x) => x.s).join(" ") : "";
      const cockTxt = apoio?.k ? apoio.k.join(" ") : "";
      return {
        ...it,
        search: norm(`${it.c} ${it.n} ${it.s} ${sinTxt} ${cockTxt}`),
      };
    });
    labsIndex[slug] = { ...lab, byCode, itemsNorm };
  }

  // Índice pré-normalizado apenas de códigos do CEMA
  const cemaList = [];
  for (const [code, reg] of Object.entries(DATA.codigos)) {
    if (!(reg.b || reg.s || reg.a)) continue;
    const parts = [code, reg.n || ""];
    if (reg.k) parts.push(...reg.k);
    if (reg.sin) parts.push(...reg.sin.map((x) => `${x.e} ${x.s}`));
    if (reg.b) parts.push(...reg.b.map((x) => x.n));
    if (reg.s) parts.push(...reg.s.map((x) => x.n));
    if (reg.a) parts.push(...reg.a.map((x) => `${x.c} ${x.d}`));
    cemaList.push({ code, reg, search: norm(parts.join(" ")) });
  }

  const siglasNorm = DATA.siglas.map((x) => ({ ...x, ns: norm(x.s), nd: norm(x.d) }));
  const tabelasNorm = DATA.tabelas.map((t) => ({
    ...t,
    nt: norm(t.titulo),
    notasNorm: t.notas.map((n) => ({ text: n, n: norm(n) })),
    itensNorm: t.itens.map((it) => ({
      ...it,
      search: norm(`${it.c} ${it.n} ${it.g || ""} ${it.x || ""}`),
    })),
  }));
  const faqNorm = DATA.faq.map((f) => ({ ...f, search: norm(`${f.q} ${f.a}`) }));
  const infNorm = DATA.informativos.map((i) => ({
    ...i,
    search: norm(`${i.titulo} ${i.categoria} ${i.paragrafos.join(" ")}`),
  }));
  const ramaisNorm = (DATA.ramais?.itens || []).map((r) => ({
    ...r,
    search: norm(`${r.categoria} ${r.subsecao} ${r.titulo} ${r.contato} ${r.observacao} ${r.extra || ""}`),
  }));

  searchIndex = { faqById, infBySlug, labsIndex, cemaList, siglasNorm, tabelasNorm, faqNorm, infNorm, ramaisNorm };
  return searchIndex;
}

async function signPayload(payloadB64, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payloadB64));
  return btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

async function createToken(origin, secret) {
  const exp = Date.now() + TOKEN_TTL_MS;
  const payload = JSON.stringify({ o: origin, e: exp, r: Math.random().toString(36).slice(2, 8) });
  const b64 = btoa(unescape(encodeURIComponent(payload)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  const sig = await signPayload(b64, secret);
  return { token: `${b64}.${sig}`, exp };
}

async function verifyToken(token, expectedOrigin, secret) {
  if (!token || !token.includes(".")) return false;
  const [b64, sig] = token.split(".", 2);
  const expectedSig = await signPayload(b64, secret);
  if (sig !== expectedSig) return false;
  try {
    const pad = b64.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((b64.length + 3) % 4);
    const data = JSON.parse(decodeURIComponent(escape(atob(pad))));
    if (!data.e || Date.now() > data.e) return false;
    if (data.o !== expectedOrigin) return false;
    return true;
  } catch {
    return false;
  }
}

function isSameOrigin(request, url) {
  const origin = request.headers.get("Origin");
  const referer = request.headers.get("Referer");
  const secFetchSite = request.headers.get("Sec-Fetch-Site");

  if (secFetchSite && secFetchSite === "cross-site") return false;
  if (origin) {
    if (origin === url.origin) return true;
    if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(url.origin)) {
      return true;
    }
    return false;
  }
  if (referer) return referer.startsWith(url.origin);
  return request.method === "GET";
}

function checkRateLimit(request) {
  const ip = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "local";
  const now = Date.now();
  let bucket = rateBuckets.get(ip);
  if (!bucket || now > bucket.reset) {
    bucket = { count: 0, reset: now + RATE_WINDOW_MS };
    rateBuckets.set(ip, bucket);
  }
  bucket.count += 1;
  if (rateBuckets.size > 2000) {
    for (const [k, v] of rateBuckets) {
      if (now > v.reset) rateBuckets.delete(k);
    }
  }
  return bucket.count <= RATE_MAX;
}

function jsonResp(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function getApoioContext(code) {
  const reg = DATA.codigos[code];
  const idx = getIndex();
  if (!reg) return null;
  const faqs = (reg.fq || []).map((id) => idx.faqById.get(id)).filter(Boolean);
  const infs = (reg.inf || [])
    .map((slug) => idx.infBySlug.get(slug))
    .filter(Boolean)
    .map(({ slug, titulo, categoria, resumo }) => ({ slug, titulo, categoria, resumo }));
  return {
    nome: reg.n || "",
    cockpit: reg.k || [],
    especiais: reg.t || [],
    sinonimos: reg.sin || [],
    faqs,
    informativos: infs,
  };
}

function queryCema(qRaw, digitsOnly) {
  const idx = getIndex();
  if (/^\d{4,8}$/.test(digitsOnly)) {
    let code = digitsOnly;
    if (digitsOnly.length < 8) {
      const padded = digitsOnly.padStart(8, "0");
      if (DATA.codigos[padded] && (DATA.codigos[padded].b || DATA.codigos[padded].s || DATA.codigos[padded].a)) {
        code = padded;
      }
    }
    if (code.length === 8) {
      const reg = DATA.codigos[code];
      const temCema = reg && (reg.b || reg.s || reg.a || reg.v);
      const apoio = getApoioContext(code);
      if (temCema) {
        return {
          type: "cema_result",
          found: true,
          code,
          nome: reg.n || "",
          cema: { b: reg.b || [], s: reg.s || [], a: reg.a || [], v: reg.v || "" },
          apoio,
        };
      }
      return {
        type: "cema_result",
        found: false,
        code,
        nome: apoio?.nome || "",
        cema: null,
        apoio,
      };
    }

    const suggestions = [];
    for (const item of idx.cemaList) {
      if (item.code.startsWith(digitsOnly) || item.code.includes(digitsOnly)) {
        suggestions.push({
          code: item.code,
          nome: item.reg.n || "",
          em_belem: Boolean(item.reg.b),
          em_sbc: Boolean(item.reg.s),
        });
        if (suggestions.length >= 15) break;
      }
    }
    return { type: "lab_partial", lab: "cema", digits: digitsOnly, suggestions };
  }

  const qNorm = norm(qRaw);
  const tokens = qNorm.split(/\s+/).filter(Boolean);
  const matches = [];
  for (const item of idx.cemaList) {
    if (matchesAllTokens(item.search, tokens)) {
      let score = 0;
      if (item.reg.b || item.reg.s) score += 5;
      if (norm(item.reg.n || "").includes(qNorm)) score += 3;
      matches.push({
        code: item.code,
        nome: item.reg.n || "",
        secao: item.reg.b && item.reg.s ? "Belém & SBC" : item.reg.b ? "Belém" : item.reg.s ? "SBC" : "Via AMB 92",
        score,
      });
    }
  }
  matches.sort((a, b) => b.score - a.score);
  return { type: "lab_search", lab: "cema", lab_nome: "Hospital CEMA", q: qRaw, matches: matches.slice(0, 20) };
}

function queryLab(labSlug, section, qRaw) {
  const idx = getIndex();
  const digitsOnly = qRaw.replace(/[\s.\-\/]/g, "");

  if (labSlug === "cema") {
    return queryCema(qRaw, digitsOnly);
  }

  const lab = idx.labsIndex[labSlug];
  if (!lab) return { error: "Laboratório não encontrado" };

  const secFilter = section && section !== "all" ? section : null;
  const infsLab = (lab.informativos || [])
    .map((s) => idx.infBySlug.get(s))
    .filter(Boolean)
    .map(({ slug, titulo, categoria, resumo }) => ({ slug, titulo, categoria, resumo }));

  // Busca por código TUSS dentro do laboratório selecionado
  if (/^\d{4,8}$/.test(digitsOnly)) {
    let code = digitsOnly;
    if (digitsOnly.length < 8) {
      const padded = digitsOnly.padStart(8, "0");
      if (lab.byCode.has(padded) || DATA.codigos[padded]) code = padded;
    }

    if (code.length === 8) {
      const rawMatches = lab.byCode.get(code) || [];
      const filteredMatches = secFilter ? rawMatches.filter((m) => m.s === secFilter) : rawMatches;
      const apoio = getApoioContext(code);
      return {
        type: "lab_result",
        found: filteredMatches.length > 0,
        code,
        lab: {
          slug: lab.slug,
          nome: lab.nome,
          secoes: lab.secoes,
          unidades: lab.unidades,
          informativos: infsLab,
        },
        section: secFilter || "all",
        matches: filteredMatches,
        other_sections: secFilter ? rawMatches.filter((m) => m.s !== secFilter) : [],
        apoio,
      };
    }

    // Código parcial dentro do laboratório
    const suggestions = [];
    const seen = new Set();
    for (const it of lab.itemsNorm) {
      if (secFilter && it.s !== secFilter) continue;
      if ((it.c.startsWith(digitsOnly) || it.c.includes(digitsOnly)) && !seen.has(it.c)) {
        seen.add(it.c);
        suggestions.push({ code: it.c, nome: it.n, secao: it.s });
        if (suggestions.length >= 15) break;
      }
    }
    return { type: "lab_partial", lab: lab.slug, lab_nome: lab.nome, digits: digitsOnly, suggestions };
  }

  // Busca por nome/sinônimo estritamente dentro do laboratório selecionado
  const qNorm = norm(qRaw);
  const tokens = qNorm.split(/\s+/).filter(Boolean);
  const matches = [];
  const seen = new Set();
  for (const it of lab.itemsNorm) {
    if (secFilter && it.s !== secFilter) continue;
    if (matchesAllTokens(it.search, tokens)) {
      const key = `${it.c}|${it.s}`;
      if (seen.has(key)) continue;
      seen.add(key);
      matches.push({ code: it.c, nome: it.n, secao: it.s });
      if (matches.length >= 25) break;
    }
  }
  return { type: "lab_search", lab: lab.slug, lab_nome: lab.nome, q: qRaw, matches };
}

function queryApoioOuProtocolos(scope, qRaw) {
  const idx = getIndex();
  const qNorm = norm(qRaw);
  const tokens = qNorm.split(/\s+/).filter(Boolean);
  if (!tokens.length) return { type: "empty" };

  if (scope === "tabelas") {
    const siglas = idx.siglasNorm
      .filter((s) => s.ns === qNorm || matchesAllTokens(`${s.ns} ${s.nd}`, tokens))
      .slice(0, 12)
      .map(({ s, d }) => ({ s, d }));
    const tabelas = [];
    for (const t of idx.tabelasNorm) {
      if (matchesAllTokens(t.nt, tokens)) {
        tabelas.push({ slug: t.slug, titulo: t.titulo, match: "Título da tabela", count: t.itens.length });
        continue;
      }
      const itemHit = t.itensNorm.find((x) => matchesAllTokens(x.search, tokens));
      if (itemHit) {
        tabelas.push({ slug: t.slug, titulo: t.titulo, match: `${itemHit.c} — ${itemHit.n}`, count: t.itens.length });
        continue;
      }
      const notaHit = t.notasNorm.find((n) => matchesAllTokens(n.n, tokens));
      if (notaHit) {
        tabelas.push({ slug: t.slug, titulo: t.titulo, match: notaHit.text.slice(0, 160), count: t.itens.length });
      }
    }
    return { type: "support_search", q: qRaw, siglas, tabelas: tabelas.slice(0, 12) };
  }

  const faq = idx.faqNorm
    .filter((f) => matchesAllTokens(f.search, tokens))
    .slice(0, 12)
    .map(({ id, q, a, codes }) => ({ id, q, a, codes }));

  const informativos = idx.infNorm
    .filter((i) => matchesAllTokens(i.search, tokens))
    .slice(0, 10)
    .map(({ slug, titulo, categoria, resumo, codes }) => ({ slug, titulo, categoria, resumo, codes }));

  return { type: "protocol_search", q: qRaw, faq, informativos };
}

function handleQuery(body) {
  const qRaw = String(body?.q || "").trim();
  const scope = String(body?.scope || "lab");
  const lab = String(body?.lab || "cema");
  const section = String(body?.section || "all");
  if (!qRaw) return { type: "empty" };

  if (scope === "lab") {
    return queryLab(lab, section, qRaw);
  }
  return queryApoioOuProtocolos(scope, qRaw);
}

function handleModule(body) {
  const kind = String(body?.kind || "");
  const slug = String(body?.slug || "");
  const section = String(body?.section || "all");
  const filter = norm(body?.filter || "");
  const page = Math.max(1, parseInt(body?.page || 1, 10) || 1);
  const tokens = filter ? filter.split(/\s+/).filter(Boolean) : [];
  const idx = getIndex();

  if (kind === "reabilitacao") {
    const r = DATA.reabilitacao || { regras: [], demais: [], informativo: null };
    const regras = tokens.length
      ? r.regras.filter((x) =>
          matchesAllTokens(norm(`${x.c} ${x.n} ${x.g || ""} ${x.sessoes || ""} ${x.atencao || ""}`), tokens)
        )
      : r.regras;
    const demais = tokens.length
      ? r.demais.filter((x) => matchesAllTokens(norm(`${x.c} ${x.n}`), tokens))
      : r.demais;
    return { kind, regras, demais, informativo: r.informativo };
  }

  if (kind === "ramais") {
    let list = section && section !== "all" ? idx.ramaisNorm.filter((r) => r.categoria === section) : idx.ramaisNorm;
    if (tokens.length) list = list.filter((r) => matchesAllTokens(r.search, tokens));
    const perPage = 60;
    const pages = Math.max(1, Math.ceil(list.length / perPage));
    const itens = list
      .slice((page - 1) * perPage, page * perPage)
      .map(({ categoria, subsecao, titulo, contato, observacao, extra }) => ({
        categoria,
        subsecao,
        titulo,
        contato,
        observacao,
        extra,
      }));
    return {
      kind,
      descricao: DATA.ramais?.descricao || "",
      categorias: DATA.ramais?.categorias || [],
      total: list.length,
      page,
      pages,
      itens,
    };
  }

  if (kind === "lab_list") {
    const lab = idx.labsIndex[slug];
    if (!lab) return { error: "Laboratório não encontrado" };
    let list = section && section !== "all" ? lab.itemsNorm.filter((x) => x.s === section) : lab.itemsNorm;
    if (tokens.length) list = list.filter((x) => matchesAllTokens(x.search, tokens));
    const perPage = 40;
    const pages = Math.max(1, Math.ceil(list.length / perPage));
    const itens = list.slice((page - 1) * perPage, page * perPage).map(({ c, n, s }) => ({ c, n, s }));
    return { kind, slug, nome: lab.nome, total: list.length, page, pages, itens };
  }

  if (kind === "siglas") {
    const filtered = tokens.length
      ? idx.siglasNorm.filter((x) => matchesAllTokens(`${x.ns} ${x.nd}`, tokens))
      : idx.siglasNorm;
    const perPage = 40;
    const pages = Math.max(1, Math.ceil(filtered.length / perPage));
    return {
      kind,
      total: filtered.length,
      page,
      pages,
      itens: filtered.slice((page - 1) * perPage, page * perPage).map(({ s, d }) => ({ s, d })),
    };
  }

  if (kind === "sinonimos") {
    const filtered = tokens.length
      ? DATA.sinonimos.filter((x) => matchesAllTokens(norm(`${x.c} ${x.e} ${x.s}`), tokens))
      : DATA.sinonimos;
    const perPage = 40;
    const pages = Math.max(1, Math.ceil(filtered.length / perPage));
    return { kind, total: filtered.length, page, pages, itens: filtered.slice((page - 1) * perPage, page * perPage) };
  }

  if (kind === "tabela") {
    const tab = idx.tabelasNorm.find((t) => t.slug === slug);
    if (!tab) return { error: "Tabela não encontrada" };
    const filtered = tokens.length ? tab.itensNorm.filter((x) => matchesAllTokens(x.search, tokens)) : tab.itensNorm;
    const perPage = 40;
    const pages = Math.max(1, Math.ceil(filtered.length / perPage));
    const itens = filtered.slice((page - 1) * perPage, page * perPage).map(({ c, n, g, x }) => ({ c, n, g, x }));
    return { kind, slug: tab.slug, titulo: tab.titulo, notas: tab.notas, total: filtered.length, page, pages, itens };
  }

  if (kind === "faq") {
    const filtered = tokens.length ? idx.faqNorm.filter((f) => matchesAllTokens(f.search, tokens)) : idx.faqNorm;
    const perPage = 30;
    const pages = Math.max(1, Math.ceil(filtered.length / perPage));
    const itens = filtered.slice((page - 1) * perPage, page * perPage).map(({ id, q, a, codes }) => ({ id, q, a, codes }));
    return { kind, total: filtered.length, page, pages, itens };
  }

  if (kind === "informativo") {
    const inf = idx.infBySlug.get(slug);
    if (!inf) return { error: "Informativo não encontrado" };
    return { kind, ...inf };
  }

  return { error: "Módulo inválido" };
}

function securityHeaders(origHeaders) {
  const h = new Headers(origHeaders);
  h.set("X-Robots-Tag", "noindex, nofollow");
  h.set("X-Content-Type-Options", "nosniff");
  h.set("X-Frame-Options", "DENY");
  h.set("Referrer-Policy", "no-referrer");
  h.set(
    "Content-Security-Policy",
    "default-src 'self'; style-src 'self' https://fonts.googleapis.com 'unsafe-inline'; font-src 'self' https://fonts.gstatic.com; script-src 'self'; connect-src 'self'; img-src 'self' data:; frame-ancestors 'none'"
  );
  return h;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const secret = env.SIGNING_KEY || DEFAULT_SECRET;

    if (
      path === "/data.json" ||
      path === "/index_data.js" ||
      path.startsWith("/worker/") ||
      path.startsWith("/src/") ||
      path.endsWith(".map")
    ) {
      return new Response("Not Found", { status: 404 });
    }

    if (path === "/api/session" && request.method === "GET") {
      if (!isSameOrigin(request, url)) return jsonResp({ error: "Origem não autorizada" }, 403);
      if (!checkRateLimit(request)) return jsonResp({ error: "Limite de requisições excedido" }, 429);
      const { token, exp } = await createToken(url.origin, secret);
      return jsonResp({
        token,
        exp,
        meta: DATA.meta,
        modules: {
          labs: DATA.labs_meta,
          ramais_cats: DATA.ramais?.categorias || [],
          tabelas: DATA.tabelas.map((t) => ({
            slug: t.slug,
            titulo: t.titulo,
            count: t.itens.length,
            notas_count: t.notas.length,
          })),
          informativos: DATA.informativos.map((i) => ({
            slug: i.slug,
            titulo: i.titulo,
            categoria: i.categoria,
            resumo: i.resumo,
            codes_count: i.codes.length,
          })),
        },
      });
    }

    if ((path === "/api/query" || path === "/api/module") && request.method === "POST") {
      if (!isSameOrigin(request, url)) return jsonResp({ error: "Origem não autorizada" }, 403);
      if (!checkRateLimit(request)) return jsonResp({ error: "Limite de requisições excedido" }, 429);
      const token = request.headers.get("X-Session-Token") || "";
      if (!(await verifyToken(token, url.origin, secret))) {
        return jsonResp({ error: "Sessão expirada ou inválida" }, 403);
      }
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResp({ error: "JSON inválido" }, 400);
      }
      const result = path === "/api/query" ? handleQuery(body) : handleModule(body);
      return jsonResp(result, result.error ? 404 : 200);
    }

    if (env.ASSETS) {
      const assetResp = await env.ASSETS.fetch(request);
      return new Response(assetResp.body, {
        status: assetResp.status,
        statusText: assetResp.statusText,
        headers: securityHeaders(assetResp.headers),
      });
    }

    return new Response("Not Found", { status: 404 });
  },
};
