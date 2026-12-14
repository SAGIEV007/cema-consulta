(() => {
  "use strict";

  const STORAGE_THEME = "cema_theme";
  const STORAGE_FONT = "cema_font";
  const MAX_RECENTES = 5;

  let sessionToken = "";
  let sessionMeta = null;
  let sessionModules = { tabelas: [], informativos: [] };
  let currentView = "unified"; // unified | cema | tabelas | protocolos
  let activeTabelaSlug = "fisio-multi";
  let activeProtocolMode = "faq"; // faq | inf:<slug>
  let debounceTimer = null;
  const recentes = [];

  const elOmnibox = document.getElementById("omnibox");
  const elLimpar = document.getElementById("btn-limpar");
  const elStage = document.getElementById("stage");
  const elSrStatus = document.getElementById("sr-status");
  const elStats = document.getElementById("meta-stats");
  const elCommandStage = document.getElementById("command-stage");
  const elRecentesWrap = document.getElementById("recentes-wrap");
  const elRecentesList = document.getElementById("recentes-list");

  function esc(txt) {
    const d = document.createElement("div");
    d.textContent = txt == null ? "" : String(txt);
    return d.innerHTML;
  }

  function aplicarTema(tema) {
    document.documentElement.setAttribute("data-theme", tema);
    localStorage.setItem(STORAGE_THEME, tema);
    document.querySelectorAll("[data-set-theme]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.setTheme === tema));
    });
  }

  function aplicarFonte(tam) {
    document.documentElement.setAttribute("data-font", tam);
    localStorage.setItem(STORAGE_FONT, tam);
    document.querySelectorAll("[data-set-font]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.setFont === tam));
    });
  }

  async function initSession() {
    const resp = await fetch("/api/session", { credentials: "same-origin" });
    if (!resp.ok) throw new Error("Sessão recusada");
    const data = await resp.json();
    sessionToken = data.token;
    sessionMeta = data.meta;
    sessionModules = data.modules;
    if (sessionModules.tabelas.length > 0 && !sessionModules.tabelas.some((t) => t.slug === activeTabelaSlug)) {
      activeTabelaSlug = sessionModules.tabelas[0].slug;
    }
    const m = sessionMeta;
    elStats.textContent = `${m.total_codigos.toLocaleString("pt-BR")} CÓDIGOS · ${m.total_tabelas} TABELAS · ${m.total_faq} FAQ · ${m.total_informativos} INFORMATIVOS`;
  }

  async function apiPost(endpoint, body) {
    if (!sessionToken) await initSession();
    let resp = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Session-Token": sessionToken,
      },
      body: JSON.stringify(body),
    });
    if (resp.status === 403) {
      await initSession();
      resp = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Session-Token": sessionToken,
        },
        body: JSON.stringify(body),
      });
    }
    if (!resp.ok) throw new Error(`Erro ${resp.status}`);
    return resp.json();
  }

  function registrarRecente(codigo) {
    const idx = recentes.indexOf(codigo);
    if (idx !== -1) recentes.splice(idx, 1);
    recentes.unshift(codigo);
    if (recentes.length > MAX_RECENTES) recentes.pop();

    elRecentesWrap.hidden = recentes.length === 0;
    elRecentesList.innerHTML = recentes
      .map((c) => `<button type="button" class="recent-chip" data-open-code="${esc(c)}">${esc(c)}</button>`)
      .join("");
    bindInteractiveTriggers(elRecentesList);
  }

  function renderUnidadeColuna(indiceRomano, nomeUnidade, itens, temAmbNoLivro, ehSbc) {
    let cls = "is-sup";
    let status = "Não localizado — enviar à supervisão";
    let orientacao = "Não dê negativa direta. Encaminhe o pedido para análise da supervisão.";

    if (itens.length > 0) {
      cls = "is-ok";
      status = "Consta no contrato da unidade";
      orientacao = "Confira se a descrição corresponde ao pedido médico e lance o código TUSS normalmente.";
    } else if (temAmbNoLivro) {
      cls = "is-amb";
      status = "Liberado mediante conferência AMB 92";
      orientacao =
        "Não consta na aba da unidade, mas possui equivalente no Livro AMB 92 abaixo. Batendo com o pedido médico, lance o código TUSS normalmente.";
      if (ehSbc) {
        orientacao += " (Em SBC, confirmar com a chefia se cirurgias/internações seguem AMB 92.)";
      }
    }

    const listaItens = itens.length
      ? `<ul class="ledger-list">
          ${itens
            .map(
              (it) => `
            <li class="ledger-item">
              ${it.g ? `<div class="ledger-meta">${esc(it.g)}${it.m ? ` · Pacote: ${esc(it.m)}` : ""}</div>` : ""}
              <div class="ledger-title">${esc(it.n)}</div>
            </li>`
            )
            .join("")}
        </ul>`
      : "";

    return `
      <section class="unit-column" aria-label="${esc(nomeUnidade)}">
        <div class="unit-verdict ${cls}">
          <span class="unit-label">${esc(indiceRomano)} · ${esc(nomeUnidade)}</span>
          <span class="unit-headline">${esc(status)}</span>
        </div>
        <p class="unit-guidance">${esc(orientacao)}</p>
        ${listaItens}
      </section>`;
  }

  function renderDossier(d) {
    registrarRecente(d.code);

    const cema = d.cema;
    const ambs = cema ? cema.a || [] : [];
    const temAmbNoLivro = ambs.some((a) => a.l);

    const blocoAlerta =
      cema && cema.v
        ? `<div class="supervision-alert" role="alert">
            <span class="alert-kicker">Ressalva da Supervisão · CEMA</span>
            <span class="alert-body">${esc(cema.v)}</span>
          </div>`
        : "";

    const blocoCockpit =
      d.cockpit && d.cockpit.length
        ? `<div class="cockpit-aliases">
            <strong>Nome no Cockpit &amp; MedCrew:</strong> ${esc(d.cockpit.join("  |  "))}
          </div>`
        : "";

    const blocoCema = cema
      ? `<div class="units-dossier">
          ${renderUnidadeColuna("I", "Belém — Matriz", cema.b || [], temAmbNoLivro, false)}
          ${renderUnidadeColuna("II", "São Bernardo do Campo", cema.s || [], temAmbNoLivro, true)}
        </div>
        <section class="dossier-block" aria-label="Equivalência AMB 92">
          <div class="block-head">
            <h3>III · Equivalência na Tabela AMB 92 (CEMA)</h3>
            <span class="block-count">${ambs.length} ${ambs.length === 1 ? "correspondência" : "correspondências"}</span>
          </div>
          ${
            ambs.length
              ? `<p class="amb-rule-callout">
                  <strong>Regra de lançamento:</strong> confira se o exame no pedido médico corresponde a uma destas descrições da AMB 92.
                  Se corresponder, <strong>lance no sistema o código TUSS ${esc(d.code)}</strong> — nunca lance o código AMB 92.
                </p>
                <ul class="ledger-list">
                  ${ambs
                    .map(
                      (a) => `
                    <li class="amb-row">
                      <span class="code-pill">${esc(a.c)}</span>
                      <span>${esc(a.d)}</span>
                    </li>`
                    )
                    .join("")}
                </ul>`
              : `<p class="unit-guidance">Sem correspondência na tabela De-Para AMB 92.</p>`
          }
        </section>`
      : "";

    const blocoEspeciais =
      d.especiais && d.especiais.length
        ? `<section class="dossier-block" aria-label="Tabelas especiais">
            <div class="block-head">
              <h3>Presença em Tabelas Especiais</h3>
              <span class="block-count">${d.especiais.length} ${d.especiais.length === 1 ? "aba" : "abas"}</span>
            </div>
            <ul class="ledger-list">
              ${d.especiais
                .map(
                  (e) => `
                <li class="ledger-item">
                  <div class="badge-row">
                    <button type="button" class="code-pill" data-open-table="${esc(e.slug)}">${esc(e.titulo)}</button>
                  </div>
                  <div class="ledger-title">${esc(e.desc)}</div>
                  ${e.extra ? `<div class="ledger-extra">${esc(e.extra)}</div>` : ""}
                </li>`
                )
                .join("")}
            </ul>
          </section>`
        : "";

    const blocoSinonimos =
      d.sinonimos && d.sinonimos.length
        ? `<section class="dossier-block" aria-label="Sinônimos">
            <div class="block-head">
              <h3>Sinônimos &amp; Nomes Comuns</h3>
              <span class="block-count">${d.sinonimos.length}</span>
            </div>
            <ul class="ledger-list">
              ${d.sinonimos
                .map(
                  (s) => `
                <li class="ledger-item">
                  <div class="ledger-title">${esc(s.s)}</div>
                  <div class="ledger-extra">${esc(s.e)}</div>
                </li>`
                )
                .join("")}
            </ul>
          </section>`
        : "";

    const blocoDocs =
      (d.faqs && d.faqs.length) || (d.informativos && d.informativos.length)
        ? `<section class="dossier-block" aria-label="Protocolos e Dúvidas ligados ao código">
            <div class="block-head">
              <h3>Protocolos &amp; Dúvidas Frequentes Relacionadas</h3>
            </div>
            <ul class="ledger-list">
              ${(d.faqs || [])
                .map(
                  (f) => `
                <li class="ledger-item">
                  <div class="ledger-meta">FAQ #${esc(f.id)}</div>
                  <div class="ledger-title">${esc(f.q)}</div>
                  <div class="ledger-extra">${esc(f.a)}</div>
                </li>`
                )
                .join("")}
              ${(d.informativos || [])
                .map(
                  (inf) => `
                <li class="ledger-item">
                  <button type="button" class="result-link-btn" data-open-inf="${esc(inf.slug)}">
                    <span class="tag-pill">${esc(inf.categoria)}</span>
                    <span class="ledger-title">${esc(inf.titulo)}</span>
                    <span class="ledger-extra">${esc(inf.resumo)}</span>
                  </button>
                </li>`
                )
                .join("")}
            </ul>
          </section>`
        : "";

    elStage.innerHTML = `
      <article class="dossier-card">
        ${blocoAlerta}
        <div class="dossier-head">
          <span class="section-tag">Dossiê 360° · Código TUSS</span>
          <div class="tuss-code-row">
            <span class="tuss-code-display">${esc(d.code)}</span>
            <button type="button" class="copy-trigger" id="btn-copiar">Copiar TUSS</button>
          </div>
          <h2 class="tuss-official-title">${esc(d.nome)}</h2>
          ${blocoCockpit}
        </div>
        ${blocoCema}
        ${blocoEspeciais}
        ${blocoSinonimos}
        ${blocoDocs}
      </article>`;

    const btnCopiar = document.getElementById("btn-copiar");
    if (btnCopiar) {
      btnCopiar.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(d.code);
          btnCopiar.textContent = "Copiado";
          setTimeout(() => (btnCopiar.textContent = "Copiar TUSS"), 1500);
        } catch {
          btnCopiar.textContent = d.code;
        }
      });
    }

    bindInteractiveTriggers(elStage);
    elSrStatus.textContent = `Código ${d.code}, ${d.nome}.`;
  }

  function renderSearchResults(res) {
    const r = res.results;
    const totalHits =
      r.siglas.length + r.codigos.length + r.tabelas.length + r.faq.length + r.informativos.length;

    if (!totalHits) {
      elStage.innerHTML = `
        <div class="standby-panel">
          <span class="section-tag">Sem Resultados</span>
          <h2>Nenhum registro encontrado para "${esc(res.q)}"</h2>
          <p>Tente buscar pelo código TUSS de 8 dígitos, por uma sigla (ex.: OCT, EAS, HLA) ou por um termo mais curto.</p>
        </div>`;
      elSrStatus.textContent = `Nenhum resultado para ${res.q}.`;
      return;
    }

    const secSiglas = r.siglas.length
      ? `<article class="dossier-card">
          <div class="dossier-block">
            <div class="block-head">
              <h3>Siglas Encontradas</h3>
              <span class="block-count">${r.siglas.length}</span>
            </div>
            <ul class="ledger-list">
              ${r.siglas
                .map(
                  (s) => `
                <li class="amb-row">
                  <span class="code-pill">${esc(s.s)}</span>
                  <span>${esc(s.d)}</span>
                </li>`
                )
                .join("")}
            </ul>
          </div>
        </article>`
      : "";

    const secCodigos = r.codigos.length
      ? `<article class="dossier-card">
          <div class="dossier-block">
            <div class="block-head">
              <h3>Exames &amp; Códigos TUSS</h3>
              <span class="block-count">${r.codigos.length} principais</span>
            </div>
            <div>
              ${r.codigos
                .map(
                  (c) => `
                <button type="button" class="result-link-btn" data-open-code="${esc(c.code)}">
                  <div class="badge-row">
                    <span class="code-pill">${esc(c.code)}</span>
                    ${c.em_belem ? `<span class="tag-pill">CEMA Belém</span>` : ""}
                    ${c.em_sbc ? `<span class="tag-pill">CEMA SBC</span>` : ""}
                    ${c.especiais.slice(0, 2).map((t) => `<span class="tag-pill">${esc(t)}</span>`).join("")}
                  </div>
                  <span class="ledger-title">${esc(c.nome)}</span>
                  ${c.sinonimo ? `<span class="ledger-extra">Sinônimos: ${esc(c.sinonimo)}</span>` : ""}
                  ${c.cockpit && c.cockpit !== c.nome ? `<span class="ledger-extra">Cockpit/MedCrew: ${esc(c.cockpit)}</span>` : ""}
                </button>`
                )
                .join("")}
            </div>
          </div>
        </article>`
      : "";

    const secTabelas = r.tabelas.length
      ? `<article class="dossier-card">
          <div class="dossier-block">
            <div class="block-head">
              <h3>Tabelas Especiais Relacionadas</h3>
              <span class="block-count">${r.tabelas.length}</span>
            </div>
            <div>
              ${r.tabelas
                .map(
                  (t) => `
                <button type="button" class="result-link-btn" data-open-table="${esc(t.slug)}">
                  <div class="badge-row">
                    <span class="tag-pill">${esc(t.count)} itens</span>
                  </div>
                  <span class="ledger-title">${esc(t.titulo)}</span>
                  <span class="ledger-extra">${esc(t.match)}</span>
                </button>`
                )
                .join("")}
            </div>
          </div>
        </article>`
      : "";

    const secFaq = r.faq.length
      ? `<article class="dossier-card">
          <div class="dossier-block">
            <div class="block-head">
              <h3>Dúvidas Frequentes</h3>
              <span class="block-count">${r.faq.length}</span>
            </div>
            <ul class="ledger-list">
              ${r.faq
                .map(
                  (f) => `
                <li class="ledger-item">
                  <div class="ledger-meta">FAQ #${esc(f.id)}</div>
                  <div class="ledger-title">${esc(f.q)}</div>
                  <div class="ledger-extra">${esc(f.a)}</div>
                </li>`
                )
                .join("")}
            </ul>
          </div>
        </article>`
      : "";

    const secInf = r.informativos.length
      ? `<article class="dossier-card">
          <div class="dossier-block">
            <div class="block-head">
              <h3>Informativos Operacionais</h3>
              <span class="block-count">${r.informativos.length}</span>
            </div>
            <div>
              ${r.informativos
                .map(
                  (i) => `
                <button type="button" class="result-link-btn" data-open-inf="${esc(i.slug)}">
                  <span class="tag-pill">${esc(i.categoria)}</span>
                  <span class="ledger-title">${esc(i.titulo)}</span>
                  <span class="ledger-extra">${esc(i.resumo)}</span>
                </button>`
                )
                .join("")}
            </div>
          </div>
        </article>`
      : "";

    elStage.innerHTML = `<div class="search-results-stack">${secSiglas}${secCodigos}${secTabelas}${secInf}${secFaq}</div>`;
    bindInteractiveTriggers(elStage);
    elSrStatus.textContent = `${totalHits} resultados encontrados para ${res.q}.`;
  }

  function renderStandby() {
    if (currentView === "cema") {
      elStage.innerHTML = `
        <div class="standby-panel">
          <div class="standby-grid">
            <div class="standby-intro">
              <span class="section-tag">Modo Contrato CEMA</span>
              <h2>Conferência Belém, São Bernardo e AMB 92.</h2>
              <p>Digite o código TUSS do pedido médico acima para ver imediatamente o status nas duas unidades do CEMA e a equivalência AMB 92.</p>
            </div>
            <div class="standby-samples">
              <span class="section-tag">Casos de Referência CEMA</span>
              <div class="sample-ledger">
                <button type="button" class="sample-row" data-open-code="40202429"><span class="sample-code">40202429</span><span class="sample-desc">Laringoscopia / alerta da supervisão</span><span class="sample-arrow">→</span></button>
                <button type="button" class="sample-row" data-open-code="40901521"><span class="sample-code">40901521</span><span class="sample-desc">US Ocular / Urgência vs. Eletivo</span><span class="sample-arrow">→</span></button>
                <button type="button" class="sample-row" data-open-code="10101039"><span class="sample-code">10101039</span><span class="sample-desc">Consulta em Pronto Socorro</span><span class="sample-arrow">→</span></button>
                <button type="button" class="sample-row" data-open-code="10101012"><span class="sample-code">10101012</span><span class="sample-desc">Consulta em Consultório / AMB 92</span><span class="sample-arrow">→</span></button>
              </div>
            </div>
          </div>
        </div>`;
    } else {
      elStage.innerHTML = `
        <div class="standby-panel">
          <div class="standby-grid">
            <div class="standby-intro">
              <span class="section-tag">Central Unificada</span>
              <h2>Tudo o que o setor usa, em uma só busca.</h2>
              <p>Pesquise qualquer código TUSS, nome do Cockpit/MedCrew, sigla médica, regra de sessão, sinônimo ou informativo operacional — sem abrir dezenas de planilhas.</p>
            </div>
            <div class="standby-samples">
              <span class="section-tag">Testes Rápidos</span>
              <div class="sample-ledger">
                <button type="button" class="sample-row" data-open-code="40202429"><span class="sample-code">40202429</span><span class="sample-desc">Dossiê 360° (CEMA + Cockpit + AMB 92)</span><span class="sample-arrow">→</span></button>
                <button type="button" class="sample-row" data-query="cone beam"><span class="sample-code">CONE BEAM</span><span class="sample-desc">Regra Cone Beam 81000510 vs TC Maxila</span><span class="sample-arrow">→</span></button>
                <button type="button" class="sample-row" data-query="OCT"><span class="sample-code">OCT</span><span class="sample-desc">Sigla + código na Oftalmologia</span><span class="sample-arrow">→</span></button>
                <button type="button" class="sample-row" data-query="DASA"><span class="sample-code">DASA</span><span class="sample-desc">Informativos de ajuste DASA e Lavoisier</span><span class="sample-arrow">→</span></button>
              </div>
            </div>
          </div>
        </div>`;
    }
    bindInteractiveTriggers(elStage);
  }

  async function renderModuleTabelas(kind = "tabela", slug = activeTabelaSlug, filter = "", page = 1) {
    activeTabelaSlug = kind === "tabela" ? slug : kind;
    const data = await apiPost("/api/module", { kind, slug, filter, page });

    const sidebarItems = [
      { kind: "siglas", slug: "siglas", titulo: "Siglas Médicas", count: sessionMeta?.total_siglas || "" },
      { kind: "sinonimos", slug: "sinonimos", titulo: "Tabela de Sinônimos", count: sessionMeta?.total_sinonimos || "" },
      ...sessionModules.tabelas.map((t) => ({ kind: "tabela", slug: t.slug, titulo: t.titulo, count: t.count })),
    ];

    const sidebarHTML = sidebarItems
      .map(
        (it) => `
      <button type="button" class="sidebar-btn ${it.slug === activeTabelaSlug ? "is-active" : ""}" data-mod-kind="${esc(it.kind)}" data-mod-slug="${esc(it.slug)}">
        <span>${esc(it.titulo)}</span>
        <span class="sidebar-count">${esc(it.count)}</span>
      </button>`
      )
      .join("");

    const titulo =
      kind === "siglas" ? "Siglas Médicas" : kind === "sinonimos" ? "Tabela de Sinônimos" : data.titulo;

    const notesHTML =
      data.notas && data.notas.length
        ? `<div class="notes-box">
            <strong>Regras e alertas da aba:</strong>
            <ul>${data.notas.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
          </div>`
        : "";

    let listHTML = "";
    if (kind === "siglas") {
      listHTML = `<ul class="ledger-list">${data.itens
        .map((x) => `<li class="amb-row"><span class="code-pill">${esc(x.s)}</span><span>${esc(x.d)}</span></li>`)
        .join("")}</ul>`;
    } else if (kind === "sinonimos") {
      listHTML = `<ul class="ledger-list">${data.itens
        .map(
          (x) => `
        <li class="ledger-item">
          <div class="badge-row"><button type="button" class="code-pill" data-open-code="${esc(x.c)}">${esc(x.c)}</button><span class="ledger-extra">${esc(x.e)}</span></div>
          <div class="ledger-title">${esc(x.s)}</div>
        </li>`
        )
        .join("")}</ul>`;
    } else {
      listHTML = `<ul class="ledger-list">${data.itens
        .map(
          (x) => `
        <li class="ledger-item">
          <div class="badge-row">
            <button type="button" class="code-pill" data-open-code="${esc(x.c)}">${esc(x.c)}</button>
            ${x.g ? `<span class="tag-pill">${esc(x.g)}</span>` : ""}
          </div>
          <div class="ledger-title">${esc(x.n)}</div>
          ${x.x ? `<div class="ledger-extra">${esc(x.x)}</div>` : ""}
        </li>`
        )
        .join("")}</ul>`;
    }

    elStage.innerHTML = `
      <div class="module-layout">
        <aside class="module-sidebar" aria-label="Índice de tabelas">
          <div class="sidebar-head">22 Tabelas + Siglas &amp; Sinônimos</div>
          <div class="sidebar-list">${sidebarHTML}</div>
        </aside>
        <section class="module-panel" aria-label="${esc(titulo)}">
          <div class="module-header">
            <h2>${esc(titulo)}</h2>
            <input type="text" id="mod-filter" class="filter-input" value="${esc(filter)}" placeholder="Filtrar nesta tabela..." aria-label="Filtrar nesta tabela" />
          </div>
          ${notesHTML}
          ${listHTML || `<p class="unit-guidance">Nenhum item encontrado com esse filtro.</p>`}
          <div class="pagination-bar">
            <span>Total: ${data.total} · Página ${data.page} de ${data.pages}</span>
            <div class="a11y-group">
              <button type="button" class="page-btn" id="pg-prev" ${data.page <= 1 ? "disabled" : ""}>Anterior</button>
              <button type="button" class="page-btn" id="pg-next" ${data.page >= data.pages ? "disabled" : ""}>Próxima</button>
            </div>
          </div>
        </section>
      </div>`;

    elStage.querySelectorAll("[data-mod-slug]").forEach((btn) => {
      btn.addEventListener("click", () => renderModuleTabelas(btn.dataset.modKind, btn.dataset.modSlug, "", 1));
    });

    const elFilter = document.getElementById("mod-filter");
    elFilter.addEventListener("input", () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => renderModuleTabelas(kind, slug, elFilter.value, 1), 220);
    });
    document.getElementById("pg-prev")?.addEventListener("click", () =>
      renderModuleTabelas(kind, slug, elFilter.value, data.page - 1)
    );
    document.getElementById("pg-next")?.addEventListener("click", () =>
      renderModuleTabelas(kind, slug, elFilter.value, data.page + 1)
    );

    bindInteractiveTriggers(elStage);
  }

  async function renderModuleProtocolos(mode = activeProtocolMode, filter = "", page = 1) {
    activeProtocolMode = mode;

    const infListHTML = sessionModules.informativos
      .map(
        (inf) => `
      <button type="button" class="sidebar-btn ${mode === `inf:${inf.slug}` ? "is-active" : ""}" data-proto-mode="inf:${esc(inf.slug)}">
        <span>${esc(inf.titulo)}</span>
      </button>`
      )
      .join("");

    const sidebarHTML = `
      <aside class="module-sidebar" aria-label="Índice de protocolos e FAQ">
        <div class="sidebar-head">FAQ &amp; 23 Informativos</div>
        <div class="sidebar-list">
          <button type="button" class="sidebar-btn ${mode === "faq" ? "is-active" : ""}" data-proto-mode="faq">
            <span>Dúvidas Frequentes (FAQ)</span>
            <span class="sidebar-count">${sessionMeta?.total_faq || 60}</span>
          </button>
          ${infListHTML}
        </div>
      </aside>`;

    let mainHTML = "";
    if (mode === "faq") {
      const data = await apiPost("/api/module", { kind: "faq", filter, page });
      mainHTML = `
        <section class="module-panel" aria-label="Dúvidas Frequentes">
          <div class="module-header">
            <h2>Dúvidas Frequentes</h2>
            <input type="text" id="proto-filter" class="filter-input" value="${esc(filter)}" placeholder="Filtrar dúvida..." aria-label="Filtrar dúvidas frequentes" />
          </div>
          <ul class="ledger-list">
            ${data.itens
              .map(
                (f) => `
              <li class="ledger-item">
                <div class="ledger-meta">FAQ #${esc(f.id)} ${f.codes.map((c) => `· <button type="button" class="code-pill" data-open-code="${esc(c)}">${esc(c)}</button>`).join(" ")}</div>
                <div class="ledger-title">${esc(f.q)}</div>
                <div class="ledger-extra">${esc(f.a)}</div>
              </li>`
              )
              .join("")}
          </ul>
          <div class="pagination-bar">
            <span>Total: ${data.total} · Página ${data.page} de ${data.pages}</span>
            <div class="a11y-group">
              <button type="button" class="page-btn" id="pg-prev" ${data.page <= 1 ? "disabled" : ""}>Anterior</button>
              <button type="button" class="page-btn" id="pg-next" ${data.page >= data.pages ? "disabled" : ""}>Próxima</button>
            </div>
          </div>
        </section>`;
    } else {
      const slug = mode.replace(/^inf:/, "");
      const inf = await apiPost("/api/module", { kind: "informativo", slug });
      mainHTML = `
        <article class="module-panel">
          <div class="module-header">
            <div>
              <span class="section-tag">${esc(inf.categoria)}</span>
              <h2>${esc(inf.titulo)}</h2>
            </div>
            <button type="button" class="back-btn" data-proto-mode="faq">Ver FAQ</button>
          </div>
          ${
            inf.codes && inf.codes.length
              ? `<div class="badge-row" style="margin-bottom: 1rem;">
                  <span class="a11y-label">Códigos citados:</span>
                  ${inf.codes.map((c) => `<button type="button" class="code-pill" data-open-code="${esc(c)}">${esc(c)}</button>`).join("")}
                </div>`
              : ""
          }
          <div class="article-body">
            ${(inf.paragrafos || []).map((p) => `<p>${esc(p)}</p>`).join("")}
          </div>
        </article>`;
    }

    elStage.innerHTML = `<div class="module-layout">${sidebarHTML}${mainHTML}</div>`;

    elStage.querySelectorAll("[data-proto-mode]").forEach((btn) => {
      btn.addEventListener("click", () => renderModuleProtocolos(btn.dataset.protoMode, "", 1));
    });

    const elFilter = document.getElementById("proto-filter");
    if (elFilter) {
      elFilter.addEventListener("input", () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => renderModuleProtocolos("faq", elFilter.value, 1), 220);
      });
      document.getElementById("pg-prev")?.addEventListener("click", () => {
        const cur = parseInt(elStage.querySelector(".pagination-bar span").textContent.match(/Página (\d+)/)?.[1] || "1", 10);
        renderModuleProtocolos("faq", elFilter.value, cur - 1);
      });
      document.getElementById("pg-next")?.addEventListener("click", () => {
        const cur = parseInt(elStage.querySelector(".pagination-bar span").textContent.match(/Página (\d+)/)?.[1] || "1", 10);
        renderModuleProtocolos("faq", elFilter.value, cur + 1);
      });
    }

    bindInteractiveTriggers(elStage);
  }

  function bindInteractiveTriggers(root) {
    root.querySelectorAll("[data-open-code]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const code = btn.dataset.openCode;
        setView("unified", false);
        elOmnibox.value = code;
        executarBusca(code);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
    root.querySelectorAll("[data-query]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const q = btn.dataset.query;
        setView("unified", false);
        elOmnibox.value = q;
        executarBusca(q);
      });
    });
    root.querySelectorAll("[data-open-table]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setView("tabelas", false);
        renderModuleTabelas("tabela", btn.dataset.openTable, "", 1);
      });
    });
    root.querySelectorAll("[data-open-inf]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setView("protocolos", false);
        renderModuleProtocolos(`inf:${btn.dataset.openInf}`, "", 1);
      });
    });
  }

  async function executarBusca(raw) {
    const q = String(raw || "").trim();
    elLimpar.hidden = !q;

    if (!q) {
      if (currentView === "tabelas") return renderModuleTabelas("tabela", activeTabelaSlug, "", 1);
      if (currentView === "protocolos") return renderModuleProtocolos(activeProtocolMode, "", 1);
      return renderStandby();
    }

    try {
      const scope = currentView === "cema" ? "cema" : "all";
      const res = await apiPost("/api/query", { q, scope });

      if (res.type === "dossier") return renderDossier(res.dossier);
      if (res.type === "not_found_cema") {
        renderDossier(res.dossier);
        const card = elStage.querySelector(".dossier-card");
        if (card) {
          const aviso = document.createElement("div");
          aviso.className = "supervision-alert";
          aviso.innerHTML = `<span class="alert-kicker">Contrato CEMA · Não consta</span><span class="alert-body">O código <strong>${esc(res.code)}</strong> não consta nas abas do CEMA nem no De-Para AMB 92 (encaminhar à supervisão se for pedido para o CEMA), mas aparece na Planilha Geral abaixo.</span>`;
          card.prepend(aviso);
        }
        return;
      }
      if (res.type === "not_found") {
        elStage.innerHTML = `
          <article class="dossier-card">
            <div class="supervision-alert" role="status">
              <span class="alert-kicker">Não localizado</span>
              <span class="alert-body">Não dê negativa direta. O código <strong>${esc(res.code)}</strong> não foi encontrado nas planilhas do CEMA nem nas tabelas da Planilha Geral — encaminhe à supervisão.</span>
            </div>
          </article>`;
        elSrStatus.textContent = `Código ${res.code} não localizado. Encaminhar à supervisão.`;
        return;
      }
      if (res.type === "partial_code") {
        elStage.innerHTML = `
          <article class="dossier-card">
            <div class="dossier-block">
              <div class="block-head">
                <h3>Códigos iniciados ou contendo "${esc(res.digits)}"</h3>
                <span class="block-count">${res.suggestions.length}</span>
              </div>
              ${res.suggestions
                .map(
                  (s) => `
                <button type="button" class="result-link-btn" data-open-code="${esc(s.code)}">
                  <div class="badge-row">
                    <span class="code-pill">${esc(s.code)}</span>
                    ${s.em_cema ? `<span class="tag-pill">CEMA</span>` : ""}
                    ${s.especiais ? `<span class="tag-pill">${s.especiais} tabela(s)</span>` : ""}
                  </div>
                  <span class="ledger-title">${esc(s.nome)}</span>
                </button>`
                )
                .join("")}
            </div>
          </article>`;
        bindInteractiveTriggers(elStage);
        return;
      }
      if (res.type === "search") return renderSearchResults(res);
    } catch {
      elStage.innerHTML = `
        <div class="standby-panel">
          <span class="section-tag">Falha de Conexão</span>
          <h2>Não foi possível consultar o servidor agora.</h2>
          <p>Recarregue a página para renovar a sessão segura.</p>
        </div>`;
    }
  }

  function setView(view, refreshContent = true) {
    currentView = view;
    document.querySelectorAll("[data-view]").forEach((btn) => {
      const active = btn.dataset.view === view;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-current", active ? "page" : "false");
    });

    const showOmnibox = view === "unified" || view === "cema";
    elCommandStage.hidden = !showOmnibox;

    if (!refreshContent) return;

    if (view === "tabelas") {
      renderModuleTabelas("tabela", activeTabelaSlug, "", 1);
    } else if (view === "protocolos") {
      renderModuleProtocolos(activeProtocolMode, "", 1);
    } else if (elOmnibox.value.trim()) {
      executarBusca(elOmnibox.value);
    } else {
      renderStandby();
    }
  }

  document.querySelectorAll("[data-set-theme]").forEach((btn) =>
    btn.addEventListener("click", () => aplicarTema(btn.dataset.setTheme))
  );
  document.querySelectorAll("[data-set-font]").forEach((btn) =>
    btn.addEventListener("click", () => aplicarFonte(btn.dataset.setFont))
  );
  document.querySelectorAll("[data-view]").forEach((btn) =>
    btn.addEventListener("click", () => setView(btn.dataset.view, true))
  );

  elOmnibox.addEventListener("input", () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => executarBusca(elOmnibox.value), 160);
  });

  elLimpar.addEventListener("click", () => {
    elOmnibox.value = "";
    executarBusca("");
    elOmnibox.focus();
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      setView("unified", false);
      elOmnibox.focus();
      elOmnibox.select();
    } else if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      setView("unified", false);
      elOmnibox.focus();
    } else if (e.key === "Escape" && document.activeElement === elOmnibox && elOmnibox.value) {
      elOmnibox.value = "";
      executarBusca("");
    }
  });

  aplicarTema(localStorage.getItem(STORAGE_THEME) || "light");
  aplicarFonte(localStorage.getItem(STORAGE_FONT) || "100");
  renderStandby();

  initSession().catch(() => {
    elStats.textContent = "Erro ao iniciar sessão segura";
  });
})();
