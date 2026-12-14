import { DATA } from "./index_data.js";

const DEFAULT_SECRET = "cema-gid-edge-hmac-2026-protect";
const TOKEN_TTL_MS = 20 * 60 * 1000;
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX = 120;

const rateBuckets = new Map();
let searchIndex = null;

function norm(s) {
  return String(s || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function getIndex() {
  if (searchIndex) return searchIndex;

  const faqById = new Map(DATA.faq.map((f) => [f.id, f]));
  const infBySlug = new Map(DATA.informativos.map((i) => [i.slug, i]));

  const codList = Object.entries(DATA.codigos).map(([code, reg]) => {
    const parts = [code, reg.n || ""];
    if (reg.k) parts.push(...reg.k);
    if (reg.sin) parts.push(...reg.sin.map((x) => `${x.e} ${x.s}`));
    if (reg.t) parts.push(...reg.t.map((x) => `${x.titulo} ${x.desc}`));
    if (reg.b) parts.push(...reg.b.map((x) => x.n));
    if (reg.s) parts.push(...reg.s.map((x) => x.n));
    return { code, reg, search: norm(parts.join(" ")) };
  });

  const siglasNorm = DATA.siglas.map((x) => ({
    ...x,
    ns: norm(x.s),
    nd: norm(x.d),
  }));

  const tabelasNorm = DATA.tabelas.map((t) => ({
    ...t,
    nt: norm(t.titulo),
    notasNorm: t.notas.map((n) => ({ text: n, n: norm(n) })),
    itensNorm: t.itens.map((it) => ({
      ...it,
      search: norm(`${it.c} ${it.n} ${it.g || ""} ${it.x || ""}`),
    })),
  }));

  const faqNorm = DATA.faq.map((f) => ({
    ...f,
    search: norm(`${f.q} ${f.a}`),
  }));

  const infNorm = DATA.informativos.map((i) => ({
    ...i,
    search: norm(`${i.titulo} ${i.categoria} ${i.paragrafos.join(" ")}`),
  }));

  searchIndex = { faqById, infBySlug, codList, siglasNorm, tabelasNorm, faqNorm, infNorm };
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
  if (referer) {
    return referer.startsWith(url.origin);
  }
  return request.method === "GET";
}

function checkRateLimit(request) {
  const ip =
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For") ||
    "local";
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

function buildDossier(code) {
  const reg = DATA.codigos[code];
  if (!reg) return null;
  const idx = getIndex();

  const faqs = (reg.fq || []).map((id) => idx.faqById.get(id)).filter(Boolean);
  const infs = (reg.inf || [])
    .map((slug) => idx.infBySlug.get(slug))
    .filter(Boolean)
    .map(({ slug, titulo, categoria, resumo }) => ({ slug, titulo, categoria, resumo }));

  const temCema = Boolean(reg.b || reg.s || reg.a || reg.v);

  return {
    code,
    nome: reg.n || "",
    cockpit: reg.k || [],
    cema: temCema
      ? {
          b: reg.b || [],
          s: reg.s || [],
          a: reg.a || [],
          v: reg.v || "",
        }
      : null,
    especiais: reg.t || [],
    sinonimos: reg.sin || [],
    faqs,
    informativos: infs,
  };
}

function matchesAllTokens(haystack, tokens) {
  for (let i = 0; i < tokens.length; i++) {
    if (!haystack.includes(tokens[i])) return false;
  }
  return true;
}

function handleQuery(body) {
  const qRaw = String(body?.q || "").trim();
  const scope = String(body?.scope || "all");
  if (!qRaw) return { type: "empty" };

  const idx = getIndex();
  const digitsOnly = qRaw.replace(/[\s.\-\/]/g, "");

  // Consulta por código numérico
  if (/^\d{4,8}$/.test(digitsOnly)) {
    let exactCode = digitsOnly;
    if (digitsOnly.length < 8) {
      const padded = digitsOnly.padStart(8, "0");
      if (DATA.codigos[padded]) exactCode = padded;
    }

    if (exactCode.length === 8) {
      const dossier = buildDossier(exactCode);
      if (dossier) {
        if (scope === "cema" && !dossier.cema) {
          return { type: "not_found_cema", code: exactCode, dossier };
        }
        return { type: "dossier", code: exactCode, dossier };
      }
      return { type: "not_found", code: exactCode };
    }

    // Código parcial: sugestões rápidas
    const partial = [];
    for (const item of idx.codList) {
      if (item.code.startsWith(digitsOnly) || item.code.includes(digitsOnly)) {
        partial.push({
          code: item.code,
          nome: item.reg.n || "",
          em_cema: Boolean(item.reg.b || item.reg.s || item.reg.a),
          especiais: (item.reg.t || []).length,
        });
        if (partial.length >= 12) break;
      }
    }
    return { type: "partial_code", digits: digitsOnly, suggestions: partial };
  }

  // Busca textual unificada (sigla, exame, sinônimo, dúvida ou informativo)
  const qNorm = norm(qRaw);
  const tokens = qNorm.split(/\s+/).filter(Boolean);
  if (!tokens.length) return { type: "empty" };

  const siglas = [];
  if (scope === "all" || scope === "tabelas") {
    for (const s of idx.siglasNorm) {
      if (s.ns === qNorm || matchesAllTokens(`${s.ns} ${s.nd}`, tokens)) {
        siglas.push({ s: s.s, d: s.d, exact: s.ns === qNorm });
      }
    }
    siglas.sort((a, b) => Number(b.exact) - Number(a.exact));
  }

  const codigos = [];
  if (scope === "all" || scope === "tabelas" || scope === "cema") {
    for (const item of idx.codList) {
      if (scope === "cema" && !(item.reg.b || item.reg.s || item.reg.a)) continue;
      if (matchesAllTokens(item.search, tokens)) {
        let score = 0;
        if (item.reg.k && item.reg.k.some((kn) => norm(kn).includes(qNorm))) score += 4;
        if (norm(item.reg.n || "").includes(qNorm)) score += 3;
        if (item.reg.sin && item.reg.sin.some((sn) => norm(sn.s).includes(qNorm))) score += 5;
        if (item.reg.b || item.reg.s) score += 2;
        if (item.reg.t) score += 2;
        codigos.push({
          code: item.code,
          nome: item.reg.n || "",
          cockpit: item.reg.k ? item.reg.k[0] : "",
          sinonimo: item.reg.sin ? item.reg.sin.map((x) => x.s).join(", ") : "",
          em_belem: Boolean(item.reg.b),
          em_sbc: Boolean(item.reg.s),
          especiais: (item.reg.t || []).map((x) => x.titulo),
          score,
        });
      }
    }
    codigos.sort((a, b) => b.score - a.score);
  }

  const tabelas = [];
  if (scope === "all" || scope === "tabelas") {
    for (const t of idx.tabelasNorm) {
      if (matchesAllTokens(t.nt, tokens)) {
        tabelas.push({ slug: t.slug, titulo: t.titulo, match: "Título da tabela", count: t.itens.length });
        continue;
      }
      const notaHit = t.notasNorm.find((n) => matchesAllTokens(n.n, tokens));
      if (notaHit) {
        tabelas.push({ slug: t.slug, titulo: t.titulo, match: notaHit.text.slice(0, 160), count: t.itens.length });
      }
    }
  }

  const faq = [];
  if (scope === "all" || scope === "protocolos") {
    for (const f of idx.faqNorm) {
      if (matchesAllTokens(f.search, tokens)) {
        faq.push({ id: f.id, q: f.q, a: f.a, codes: f.codes });
        if (faq.length >= 10) break;
      }
    }
  }

  const informativos = [];
  if (scope === "all" || scope === "protocolos") {
    for (const inf of idx.infNorm) {
      if (matchesAllTokens(inf.search, tokens)) {
        informativos.push({
          slug: inf.slug,
          titulo: inf.titulo,
          categoria: inf.categoria,
          resumo: inf.resumo,
          codes: inf.codes,
        });
        if (informativos.length >= 8) break;
      }
    }
  }

  return {
    type: "search",
    q: qRaw,
    results: {
      siglas: siglas.slice(0, 8),
      codigos: codigos.slice(0, 12),
      tabelas: tabelas.slice(0, 8),
      faq,
      informativos,
    },
  };
}

function handleModule(body) {
  const kind = String(body?.kind || "");
  const slug = String(body?.slug || "");
  const filter = norm(body?.filter || "");
  const page = Math.max(1, parseInt(body?.page || 1, 10) || 1);
  const tokens = filter ? filter.split(/\s+/).filter(Boolean) : [];
  const idx = getIndex();

  if (kind === "siglas") {
    const filtered = tokens.length
      ? idx.siglasNorm.filter((x) => matchesAllTokens(`${x.ns} ${x.nd}`, tokens))
      : idx.siglasNorm;
    const perPage = 40;
    const pages = Math.max(1, Math.ceil(filtered.length / perPage));
    const slice = filtered.slice((page - 1) * perPage, page * perPage).map(({ s, d }) => ({ s, d }));
    return { kind, total: filtered.length, page, pages, itens: slice };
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
    const filtered = tokens.length
      ? tab.itensNorm.filter((x) => matchesAllTokens(x.search, tokens))
      : tab.itensNorm;
    const perPage = 40;
    const pages = Math.max(1, Math.ceil(filtered.length / perPage));
    const itens = filtered.slice((page - 1) * perPage, page * perPage).map(({ c, n, g, x }) => ({ c, n, g, x }));
    return { kind, slug: tab.slug, titulo: tab.titulo, notas: tab.notas, total: filtered.length, page, pages, itens };
  }

  if (kind === "faq") {
    const filtered = tokens.length
      ? idx.faqNorm.filter((f) => matchesAllTokens(f.search, tokens))
      : idx.faqNorm;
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

    // Bloqueia acesso direto a dados brutos ou fontes internos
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
      if (!isSameOrigin(request, url)) {
        return jsonResp({ error: "Origem não autorizada" }, 403);
      }
      if (!checkRateLimit(request)) {
        return jsonResp({ error: "Limite de requisições excedido" }, 429);
      }
      const { token, exp } = await createToken(url.origin, secret);
      return jsonResp({
        token,
        exp,
        meta: DATA.meta,
        modules: {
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
      if (!isSameOrigin(request, url)) {
        return jsonResp({ error: "Origem não autorizada" }, 403);
      }
      if (!checkRateLimit(request)) {
        return jsonResp({ error: "Limite de requisições excedido" }, 429);
      }
      const token = request.headers.get("X-Session-Token") || "";
      const valid = await verifyToken(token, url.origin, secret);
      if (!valid) {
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
