(() => {
  "use strict";

  const STORAGE_THEME = "cema_theme";
  const STORAGE_FONT = "cema_font";
  const STORAGE_LAB = "rede_active_lab";
  const MAX_RECENTES = 5;

  let sessionToken = "";
  let sessionMeta = null;
  let sessionModules = { labs: [], tabelas: [], informativos: [] };
  let currentView = "lab"; // lab | reabilitacao | tabelas | protocolos
  let activeLabSlug = localStorage.getItem(STORAGE_LAB) || "cema";
  let activeLabSection = "all";
  let activeReabSub = "regras"; // regras | demais | informativo
  let activeTabelaSlug = "";
  let activeProtocolMode = "faq";
  let debounceTimer = null;
  const recentes = [];

  const elCommandStage = document.getElementById("lab-command-stage");
  const elLabFilter = document.getElementById("lab-filter-input");
  const elLabChipsGrid = document.getElementById("lab-chips-grid");
  const elLabActiveName = document.getElementById("lab-active-name");
  const elLabActiveSub = document.getElementById("lab-active-sub");
  const elLabSectionsBar = document.getElementById("lab-sections-bar");
  const elLabSectionsList = document.getElementById("lab-sections-list");
  const elBuscaLabNome = document.getElementById("busca-lab-nome");
  const elInput = document.getElementById("busca-principal");
  const elLimpar = document.getElementById("btn-limpar");
  const elStage = document.getElementById("stage");
  const elSrStatus = document.getElementById("sr-status");
  const elStats = document.getElementById("meta-stats");
  const elRecentesWrap = document.getElementById("recentes-wrap");
  const elRecentesList = document.getElementById("recentes-list");

  function esc(txt) {
    const d = document.createElement("div");
    d.textContent = txt == null ? "" : String(txt);
    return d.innerHTML;
  }

  function norm(s) {
    return String(s || "")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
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

  function getActiveLab() {
    return (
      sessionModules.labs.find((l) => l.slug === activeLabSlug) ||
      sessionModules.labs[0] || {
        slug: "cema",
        nome: "Hospital CEMA",
        subtitulo: "Belém · São Bernardo · AMB 92",
        total_codigos: 4722,
        secoes: [],
        informativos: [],
        unidades: [],
      }
    );
  }

  async function initSession() {
    const resp = await fetch("/api/session", { credentials: "same-origin" });
    if (!resp.ok) throw new Error("Sessão recusada");
    const data = await resp.json();
    sessionToken = data.token;
    sessionMeta = data.meta;
    sessionModules = data.modules;

    if (!sessionModules.labs.some((l) => l.slug === activeLabSlug)) {
      activeLabSlug = "cema";
    }
    if (!activeTabelaSlug && sessionModules.tabelas.length > 0) {
      activeTabelaSlug = sessionModules.tabelas[0].slug;
    }

    const m = sessionMeta;
    elStats.textContent = `${m.total_labs} LABORATÓRIOS · REABILITAÇÃO · ${m.total_tabelas} TABELAS · ${m.total_faq} FAQ · ${m.total_informativos} INFORMATIVOS`;

    renderLabControls();
    if (currentView === "lab" && !elInput.value.trim()) {
      renderStandby();
    }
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
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    return resp.json();
  }

  function renderLabChips(filterText = "") {
    const f = norm(filterText);
    const list = sessionModules.labs.filter(
      (l) => !f || norm(`${l.nome} ${l.subtitulo}`).includes(f)
    );
    elLabChipsGrid.innerHTML = list.length
      ? list
          .map(
            (l) => `
          <button
            type="button"
            class="lab-chip ${l.slug === activeLabSlug ? "is-active" : ""}"
            role="radio"
            aria-checked="${String(l.slug === activeLabSlug)}"
            data-select-lab="${esc(l.slug)}"
          >
            ${esc(l.nome.replace("Hospital ", ""))}
          </button>`
          )
          .join("")
      : `<span class="picker-sub">Nenhum laboratório encontrado para "${esc(filterText)}".</span>`;

    elLabChipsGrid.querySelectorAll("[data-select-lab]").forEach((btn) => {
      btn.addEventListener("click", () => selecionarLab(btn.dataset.selectLab));
    });
  }

  function renderLabControls() {
    const lab = getActiveLab();
    renderLabChips(elLabFilter.value);

    elLabActiveName.textContent = lab.nome;
    elLabActiveSub.textContent = `${lab.total_codigos.toLocaleString("pt-BR")} códigos · ${lab.subtitulo}`;
    elBuscaLabNome.textContent = lab.nome;
    elInput.placeholder = `Código TUSS ou exame em ${lab.nome}...`;

    if (lab.slug !== "cema" && lab.secoes && lab.secoes.length > 1) {
      elLabSectionsBar.hidden = false;
      const pills = [{ key: "all", label: "Todos" }, ...lab.secoes.map((s) => ({ key: s, label: s }))];
      elLabSectionsList.innerHTML = pills
        .map(
          (p) => `
        <button type="button" class="sec-pill ${activeLabSection === p.key ? "is-active" : ""}" data-lab-sec="${esc(p.key)}">
          ${esc(p.label)}
        </button>`
        )
        .join("");
      elLabSectionsList.querySelectorAll("[data-lab-sec]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeLabSection = btn.dataset.labSec;
          renderLabControls();
          if (elInput.value.trim()) executarBusca(elInput.value);
          else renderStandby();
        });
      });
    } else {
      elLabSectionsBar.hidden = true;
      activeLabSection = "all";
    }
  }

  function selecionarLab(slug) {
    activeLabSlug = slug;
    activeLabSection = "all";
    localStorage.setItem(STORAGE_LAB, slug);
    renderLabControls();
    if (elInput.value.trim()) {
      executarBusca(elInput.value);
    } else {
      renderStandby();
    }
    elInput.focus();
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

  function renderApoioBlocks(apoio) {
    if (!apoio) return "";
    const specials =
      apoio.especiais && apoio.especiais.length
        ? `<section class="dossier-block">
            <div class="block-head">
              <h3>Observações das Tabelas de Apoio</h3>
              <span class="block-count">${apoio.especiais.length}</span>
            </div>
            <ul class="ledger-list">
              ${apoio.especiais
                .map(
                  (e) => `
                <li class="ledger-item">
                  <div class="badge-row">
                    ${
                      e.slug === "fisio-multi" || e.slug === "reabilitacao"
                        ? `<button type="button" class="code-pill" data-open-reab="1">${esc(e.titulo)}</button>`
                        : `<button type="button" class="code-pill" data-open-table="${esc(e.slug)}">${esc(e.titulo)}</button>`
                    }
                  </div>
                  <div class="ledger-title">${esc(e.desc)}</div>
                  ${e.extra ? `<div class="ledger-extra">${esc(e.extra)}</div>` : ""}
                </li>`
                )
                .join("")}
            </ul>
          </section>`
        : "";

    const syns =
      apoio.sinonimos && apoio.sinonimos.length
        ? `<section class="dossier-block">
            <div class="block-head"><h3>Sinônimos</h3></div>
            <ul class="ledger-list">
              ${apoio.sinonimos
                .map((s) => `<li class="ledger-item"><div class="ledger-title">${esc(s.s)}</div><div class="ledger-extra">${esc(s.e)}</div></li>`)
                .join("")}
            </ul>
          </section>`
        : "";

    const docs =
      (apoio.faqs && apoio.faqs.length) || (apoio.informativos && apoio.informativos.length)
        ? `<section class="dossier-block">
            <div class="block-head"><h3>Protocolos &amp; Dúvidas Relacionadas</h3></div>
            <ul class="ledger-list">
              ${(apoio.faqs || [])
                .map((f) => `<li class="ledger-item"><div class="ledger-meta">FAQ #${esc(f.id)}</div><div class="ledger-title">${esc(f.q)}</div><div class="ledger-extra">${esc(f.a)}</div></li>`)
                .join("")}
              ${(apoio.informativos || [])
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

    return specials + syns + docs;
  }

  function renderCemaResult(res) {
    registrarRecente(res.code);
    const cema = res.cema;
    const apoio = res.apoio;
    const nome = res.nome || apoio?.nome || "Código não identificado na base";

    if (!res.found) {
      elStage.innerHTML = `
        <article class="dossier-card">
          <div class="verdict-strip is-sup">
            <span class="verdict-kicker">Hospital CEMA · Não localizado</span>
            <span class="verdict-headline">NÃO CONSTA NO CONTRATO DO CEMA</span>
            <span class="verdict-sub">Não dê negativa direta. O código ${esc(res.code)} não consta em Belém, SBC nem no De-Para AMB 92 — encaminhe à supervisão.</span>
          </div>
          <div class="dossier-head">
            <div class="tuss-code-row">
              <span class="tuss-code-display">${esc(res.code)}</span>
              <button type="button" class="copy-trigger" id="btn-copiar">Copiar TUSS</button>
            </div>
            <h2 class="tuss-official-title">${esc(nome)}</h2>
            ${apoio?.cockpit?.length ? `<div class="cockpit-aliases"><strong>Cockpit &amp; MedCrew:</strong> ${esc(apoio.cockpit.join(" | "))}</div>` : ""}
          </div>
          ${renderApoioBlocks(apoio)}
        </article>`;
      bindCopy(res.code);
      bindInteractiveTriggers(elStage);
      elSrStatus.textContent = `Código ${res.code} não consta no contrato do CEMA.`;
      return;
    }

    const ambs = cema.a || [];
    const temAmbNoLivro = ambs.some((a) => a.l);
    const blocoAlerta = cema.v
      ? `<div class="supervision-alert" role="alert"><span class="alert-kicker">Ressalva da Supervisão · CEMA</span><span class="alert-body">${esc(cema.v)}</span></div>`
      : "";

    elStage.innerHTML = `
      <article class="dossier-card">
        ${blocoAlerta}
        <div class="dossier-head">
          <span class="section-tag">Hospital CEMA · Código TUSS</span>
          <div class="tuss-code-row">
            <span class="tuss-code-display">${esc(res.code)}</span>
            <button type="button" class="copy-trigger" id="btn-copiar">Copiar TUSS</button>
          </div>
          <h2 class="tuss-official-title">${esc(nome)}</h2>
          ${apoio?.cockpit?.length ? `<div class="cockpit-aliases"><strong>Cockpit &amp; MedCrew:</strong> ${esc(apoio.cockpit.join(" | "))}</div>` : ""}
        </div>

        <div class="units-dossier">
          ${renderUnidadeColuna("I", "Belém — Matriz", cema.b || [], temAmbNoLivro, false)}
          ${renderUnidadeColuna("II", "São Bernardo do Campo", cema.s || [], temAmbNoLivro, true)}
        </div>

        <section class="dossier-block">
          <div class="block-head">
            <h3>III · Equivalência na Tabela AMB 92 (CEMA)</h3>
            <span class="block-count">${ambs.length} ${ambs.length === 1 ? "opção" : "opções"}</span>
          </div>
          ${
            ambs.length
              ? `<p class="amb-rule-callout">
                  <strong>Regra de lançamento:</strong> confira se o exame do pedido médico corresponde a uma destas descrições da AMB 92.
                  Se corresponder, <strong>lance no sistema o código TUSS ${esc(res.code)}</strong> — nunca lance o código AMB 92.
                </p>
                <ul class="ledger-list">
                  ${ambs.map((a) => `<li class="amb-row"><span class="code-pill">${esc(a.c)}</span><span>${esc(a.d)}</span></li>`).join("")}
                </ul>`
              : `<p class="unit-guidance">Sem correspondência na tabela De-Para AMB 92.</p>`
          }
        </section>
        ${renderApoioBlocks(apoio)}
      </article>`;
    bindCopy(res.code);
    bindInteractiveTriggers(elStage);
    elSrStatus.textContent = `CEMA, código ${res.code}, ${nome}.`;
  }

  function renderLabResult(res) {
    registrarRecente(res.code);
    const lab = res.lab;
    const apoio = res.apoio;
    const nomeOficial = apoio?.nome || res.matches[0]?.n || "Código não identificado na base ANS";

    let bannerHTML = "";
    if (res.found) {
      const secs = [...new Set(res.matches.map((m) => m.s))].join(" · ");
      bannerHTML = `
        <div class="verdict-strip is-ok">
          <span class="verdict-kicker">${esc(lab.nome)} · ${esc(secs)}</span>
          <span class="verdict-headline">CONSTA NO CONTRATO DE ${esc(lab.nome.toUpperCase())}</span>
          <span class="verdict-sub">Confira a descrição abaixo com o pedido médico e lance o código TUSS ${esc(res.code)}.</span>
        </div>`;
    } else if (res.other_sections && res.other_sections.length) {
      const secsOut = [...new Set(res.other_sections.map((m) => m.s))].join(", ");
      bannerHTML = `
        <div class="verdict-strip is-amb">
          <span class="verdict-kicker">${esc(lab.nome)} · Filtro: ${esc(res.section)}</span>
          <span class="verdict-headline">NÃO CONSTA EM "${esc(res.section.toUpperCase())}", MAS CONSTA EM OUTRA CATEGORIA DESTE LAB</span>
          <span class="verdict-sub">Localizado neste mesmo laboratório em: <strong>${esc(secsOut)}</strong>.</span>
        </div>`;
    } else {
      bannerHTML = `
        <div class="verdict-strip is-sup">
          <span class="verdict-kicker">${esc(lab.nome)} · Ausente na planilha do prestador</span>
          <span class="verdict-headline">NÃO CONSTA NO CONTRATO DE ${esc(lab.nome.toUpperCase())}</span>
          <span class="verdict-sub">O código ${esc(res.code)} não está listado no contrato deste laboratório. Confira as orientações ou encaminhe conforme fluxo do setor.</span>
        </div>`;
    }

    const todosItens = res.found ? res.matches : res.other_sections || [];
    const blocoItensLab = todosItens.length
      ? `<section class="dossier-block">
          <div class="block-head">
            <h3>Registros na Planilha de ${esc(lab.nome)}</h3>
            <span class="block-count">${todosItens.length}</span>
          </div>
          <ul class="ledger-list">
            ${todosItens
              .map(
                (m) => `
              <li class="ledger-item">
                <div class="badge-row"><span class="tag-pill">${esc(m.s)}</span></div>
                <div class="ledger-title">${esc(m.n)}</div>
              </li>`
              )
              .join("")}
          </ul>
        </section>`
      : "";

    const blocoInfLab =
      lab.informativos && lab.informativos.length
        ? `<section class="dossier-block">
            <div class="block-head"><h3>Informativos Específicos deste Prestador</h3></div>
            <div>
              ${lab.informativos
                .map(
                  (inf) => `
                <button type="button" class="result-link-btn" data-open-inf="${esc(inf.slug)}">
                  <span class="tag-pill">${esc(inf.categoria)}</span>
                  <span class="ledger-title">${esc(inf.titulo)}</span>
                  <span class="ledger-extra">${esc(inf.resumo)}</span>
                </button>`
                )
                .join("")}
            </div>
          </section>`
        : "";

    elStage.innerHTML = `
      <article class="dossier-card">
        ${bannerHTML}
        <div class="dossier-head">
          <span class="section-tag">${esc(lab.nome)} · Código TUSS</span>
          <div class="tuss-code-row">
            <span class="tuss-code-display">${esc(res.code)}</span>
            <button type="button" class="copy-trigger" id="btn-copiar">Copiar TUSS</button>
          </div>
          <h2 class="tuss-official-title">${esc(nomeOficial)}</h2>
          ${apoio?.cockpit?.length ? `<div class="cockpit-aliases"><strong>Cockpit &amp; MedCrew:</strong> ${esc(apoio.cockpit.join(" | "))}</div>` : ""}
        </div>
        ${blocoItensLab}
        ${blocoInfLab}
        ${renderApoioBlocks(apoio)}
      </article>`;

    bindCopy(res.code);
    bindInteractiveTriggers(elStage);
    elSrStatus.textContent = `${lab.nome}: código ${res.code} ${res.found ? "consta no contrato" : "não consta no contrato"}.`;
  }

  function renderLabTextMatches(res) {
    if (!res.matches.length) {
      elStage.innerHTML = `
        <div class="standby-panel">
          <span class="section-tag">${esc(res.lab_nome)}</span>
          <h2>Nenhum exame encontrado para "${esc(res.q)}" neste laboratório</h2>
          <p>A busca está filtrando apenas os códigos liberados em <strong>${esc(res.lab_nome)}</strong>.</p>
        </div>`;
      return;
    }

    elStage.innerHTML = `
      <article class="dossier-card">
        <div class="dossier-block">
          <div class="block-head">
            <h3>Exames encontrados em ${esc(res.lab_nome)}</h3>
            <span class="block-count">${res.matches.length} resultados</span>
          </div>
          <div>
            ${res.matches
              .map(
                (m) => `
              <button type="button" class="result-link-btn" data-open-code="${esc(m.code)}">
                <div class="badge-row">
                  <span class="code-pill">${esc(m.code)}</span>
                  ${m.secao ? `<span class="tag-pill">${esc(m.secao)}</span>` : ""}
                </div>
                <span class="ledger-title">${esc(m.nome)}</span>
              </button>`
              )
              .join("")}
          </div>
        </div>
      </article>`;
    bindInteractiveTriggers(elStage);
    elSrStatus.textContent = `${res.matches.length} exames encontrados em ${res.lab_nome}.`;
  }

  function bindCopy(code) {
    const btn = document.getElementById("btn-copiar");
    if (!btn) return;
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code);
        btn.textContent = "Copiado";
        setTimeout(() => (btn.textContent = "Copiar TUSS"), 1500);
      } catch {
        btn.textContent = code;
      }
    });
  }

  function renderStandby() {
    const lab = getActiveLab();
    const isCema = lab.slug === "cema";
    const unidadesHTML =
      lab.unidades && lab.unidades.length
        ? `<div class="dossier-block" style="padding: 1rem 0 0; margin-top: 1rem;">
            <div class="block-head"><h3>Unidades &amp; Bairros (${lab.unidades.length})</h3></div>
            <ul class="ledger-list">
              ${lab.unidades.map((u) => `<li class="ledger-item"><div class="ledger-title">${esc(u.b)}</div><div class="ledger-extra">${esc(u.p)}</div></li>`).join("")}
            </ul>
          </div>`
        : "";

    const samples = isCema
      ? [
          { c: "40202429", d: "Laringoscopia / alerta da supervisão" },
          { c: "40901521", d: "US Ocular / Urgência vs. Eletivo" },
          { c: "10101039", d: "Consulta em Pronto Socorro" },
          { c: "10101012", d: "Consulta em Consultório / AMB 92" },
        ]
      : [
          { q: "hemograma", d: `Buscar "hemograma" em ${lab.nome}` },
          { q: "vitamina", d: `Buscar "vitamina" em ${lab.nome}` },
          { q: "ressonancia", d: `Buscar "ressonancia" em ${lab.nome}` },
          { q: "ultrassom", d: `Buscar "ultrassom" em ${lab.nome}` },
        ];

    elStage.innerHTML = `
      <div class="standby-panel">
        <div class="standby-grid">
          <div class="standby-intro">
            <span class="section-tag">Laboratório Selecionado</span>
            <h2>${esc(lab.nome)}</h2>
            <p>
              Você está consultando estritamente os <strong>${lab.total_codigos.toLocaleString("pt-BR")} códigos TUSS</strong>
              liberados no contrato de <strong>${esc(lab.nome)}</strong>.
            </p>
            ${!isCema ? `<button type="button" class="browse-lab-btn" id="btn-browse-lab">Ver lista completa deste laboratório</button>` : ""}
            ${unidadesHTML}
          </div>
          <div class="standby-samples">
            <span class="section-tag">Consultas Rápidas em ${esc(lab.nome)}</span>
            <div class="sample-ledger">
              ${samples
                .map((s) =>
                  s.c
                    ? `<button type="button" class="sample-row" data-open-code="${esc(s.c)}"><span class="sample-code">${esc(s.c)}</span><span class="sample-desc">${esc(s.d)}</span><span class="sample-arrow">→</span></button>`
                    : `<button type="button" class="sample-row" data-query="${esc(s.q)}"><span class="sample-code">${esc(s.q.toUpperCase())}</span><span class="sample-desc">${esc(s.d)}</span><span class="sample-arrow">→</span></button>`
                )
                .join("")}
            </div>
          </div>
        </div>
      </div>`;

    document.getElementById("btn-browse-lab")?.addEventListener("click", () => renderLabCatalog(lab.slug, activeLabSection, "", 1));
    bindInteractiveTriggers(elStage);
  }

  async function renderLabCatalog(slug, section = "all", filter = "", page = 1) {
    elStage.innerHTML = `<div class="standby-panel"><p>Carregando catálogo...</p></div>`;
    try {
      const data = await apiPost("/api/module", { kind: "lab_list", slug, section, filter, page });
      elStage.innerHTML = `
        <article class="module-panel">
          <div class="module-header">
            <div>
              <span class="section-tag">Catálogo do Prestador</span>
              <h2>${esc(data.nome)}</h2>
            </div>
            <input type="text" id="lab-cat-filter" class="filter-input" value="${esc(filter)}" placeholder="Filtrar neste laboratório..." />
          </div>
          <ul class="ledger-list">
            ${data.itens
              .map(
                (it) => `
              <li class="ledger-item">
                <div class="badge-row">
                  <button type="button" class="code-pill" data-open-code="${esc(it.c)}">${esc(it.c)}</button>
                  <span class="tag-pill">${esc(it.s)}</span>
                </div>
                <div class="ledger-title">${esc(it.n)}</div>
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
        </article>`;
      const elF = document.getElementById("lab-cat-filter");
      elF.addEventListener("input", () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => renderLabCatalog(slug, section, elF.value, 1), 220);
      });
      document.getElementById("pg-prev")?.addEventListener("click", () => renderLabCatalog(slug, section, elF.value, data.page - 1));
      document.getElementById("pg-next")?.addEventListener("click", () => renderLabCatalog(slug, section, elF.value, data.page + 1));
      bindInteractiveTriggers(elStage);
    } catch (err) {
      elStage.innerHTML = `<div class="standby-panel"><h2>Erro ao carregar catálogo</h2><p>${esc(err.message)}</p></div>`;
    }
  }

  // Aba II Dedicada: Reabilitação & Equipe Multi
  async function renderReabilitacao(sub = activeReabSub, filter = "") {
    activeReabSub = sub;
    elStage.innerHTML = `<div class="standby-panel"><p>Carregando Reabilitação &amp; Equipe Multi...</p></div>`;
    try {
      const data = await apiPost("/api/module", { kind: "reabilitacao", filter });

      let bodyHTML = "";
      if (sub === "regras") {
        bodyHTML = data.regras.length
          ? `<div class="reab-cards-grid">
              ${data.regras
                .map(
                  (r) => `
                <article class="reab-card">
                  <div class="reab-card-head">
                    <span class="reab-spec">${esc(r.g || "Especialidade")}</span>
                    <div class="reab-meta-right">
                      ${r.validade ? `<span class="reab-validity">Validade: ${esc(r.validade)}</span>` : ""}
                      <button type="button" class="code-pill" data-copy-inline="${esc(r.c)}">TUSS ${esc(r.c)} · Copiar</button>
                    </div>
                  </div>
                  <h3 class="reab-proc-title">${esc(r.n)}</h3>
                  <div class="reab-cols">
                    ${
                      r.sessoes
                        ? `<div class="reab-box is-sessions"><span class="reab-box-title">Quantidade de Sessões</span>${esc(r.sessoes)}</div>`
                        : ""
                    }
                    ${
                      r.atencao
                        ? `<div class="reab-box is-attention"><span class="reab-box-title">Atenção Obrigatória</span>${esc(r.atencao)}</div>`
                        : ""
                    }
                  </div>
                </article>`
                )
                .join("")}
            </div>`
          : `<div class="standby-panel"><p>Nenhuma especialidade encontrada com "${esc(filter)}".</p></div>`;
      } else if (sub === "demais") {
        bodyHTML = `
          <article class="module-panel">
            <div class="module-header">
              <h2>Demais Códigos de Reabilitação (${data.demais.length})</h2>
            </div>
            <ul class="ledger-list">
              ${data.demais
                .map(
                  (it) => `
                <li class="ledger-item">
                  <div class="badge-row"><button type="button" class="code-pill" data-copy-inline="${esc(it.c)}">${esc(it.c)} · Copiar</button></div>
                  <div class="ledger-title">${esc(it.n)}</div>
                </li>`
                )
                .join("")}
            </ul>
          </article>`;
      } else if (data.informativo) {
        bodyHTML = `
          <article class="module-panel">
            <div class="module-header">
              <div>
                <span class="section-tag">Orientação Oficial</span>
                <h2>${esc(data.informativo.titulo)}</h2>
              </div>
            </div>
            <div class="article-body">
              ${(data.informativo.paragrafos || []).map((p) => `<p>${esc(p)}</p>`).join("")}
            </div>
          </article>`;
      }

      elStage.innerHTML = `
        <div class="reab-shell">
          <div class="reab-topbar">
            <div class="module-header" style="border-bottom: 0; padding-bottom: 0; margin-bottom: 0;">
              <div>
                <span class="section-tag">Fisio · Acupuntura · T.O. · Nutrição · Psico · Fono</span>
                <h2>Reabilitação &amp; Equipe Multidisciplinar</h2>
              </div>
              <input type="text" id="reab-filter" class="filter-input" value="${esc(filter)}" placeholder="Filtrar especialidade ou código TUSS..." />
            </div>
            <div class="reab-subtabs" role="group" aria-label="Visões de Reabilitação">
              <button type="button" class="sec-pill ${sub === "regras" ? "is-active" : ""}" data-reab-sub="regras">Regras de Sessões &amp; Validade (${data.regras.length})</button>
              <button type="button" class="sec-pill ${sub === "demais" ? "is-active" : ""}" data-reab-sub="demais">Demais Códigos (${data.demais.length})</button>
              <button type="button" class="sec-pill ${sub === "informativo" ? "is-active" : ""}" data-reab-sub="informativo">Informativo Oficial</button>
            </div>
          </div>
          ${bodyHTML}
        </div>`;

      elStage.querySelectorAll("[data-reab-sub]").forEach((btn) =>
        btn.addEventListener("click", () => renderReabilitacao(btn.dataset.reabSub, filter))
      );
      const elF = document.getElementById("reab-filter");
      elF.addEventListener("input", () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => renderReabilitacao(sub === "informativo" ? "regras" : sub, elF.value), 200);
      });
      elStage.querySelectorAll("[data-copy-inline]").forEach((btn) =>
        btn.addEventListener("click", async () => {
          const code = btn.dataset.copyInline;
          try {
            await navigator.clipboard.writeText(code);
            btn.textContent = `${code} · Copiado!`;
            setTimeout(() => (btn.textContent = `TUSS ${code} · Copiar`), 1400);
          } catch {}
        })
      );
    } catch (err) {
      elStage.innerHTML = `<div class="standby-panel"><h2>Erro ao carregar Reabilitação</h2><p>${esc(err.message)}</p></div>`;
    }
  }

  // Aba III (Penúltima): Tabelas de Apoio
  async function renderModuleTabelas(kind = "tabela", slug = activeTabelaSlug, filter = "", page = 1) {
    if (!slug && kind === "tabela") {
      slug = sessionModules.tabelas[0]?.slug || "ressonancia";
    }
    activeTabelaSlug = kind === "tabela" ? slug : kind;
    elStage.innerHTML = `<div class="standby-panel"><p>Carregando tabela de apoio...</p></div>`;

    try {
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

      const titulo = kind === "siglas" ? "Siglas Médicas" : kind === "sinonimos" ? "Tabela de Sinônimos" : data.titulo;
      const notesHTML =
        data.notas && data.notas.length
          ? `<div class="notes-box"><strong>Regras e alertas da aba:</strong><ul>${data.notas.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></div>`
          : "";

      let listHTML = "";
      if (kind === "siglas") {
        listHTML = `<ul class="ledger-list">${data.itens.map((x) => `<li class="amb-row"><span class="code-pill">${esc(x.s)}</span><span>${esc(x.d)}</span></li>`).join("")}</ul>`;
      } else if (kind === "sinonimos") {
        listHTML = `<ul class="ledger-list">${data.itens
          .map((x) => `<li class="ledger-item"><div class="badge-row"><button type="button" class="code-pill" data-open-code="${esc(x.c)}">${esc(x.c)}</button><span class="ledger-extra">${esc(x.e)}</span></div><div class="ledger-title">${esc(x.s)}</div></li>`)
          .join("")}</ul>`;
      } else {
        listHTML = `<ul class="ledger-list">${data.itens
          .map((x) => `<li class="ledger-item"><div class="badge-row"><button type="button" class="code-pill" data-open-code="${esc(x.c)}">${esc(x.c)}</button>${x.g ? `<span class="tag-pill">${esc(x.g)}</span>` : ""}</div><div class="ledger-title">${esc(x.n)}</div>${x.x ? `<div class="ledger-extra">${esc(x.x)}</div>` : ""}</li>`)
          .join("")}</ul>`;
      }

      elStage.innerHTML = `
        <div class="module-layout">
          <aside class="module-sidebar" aria-label="Índice de tabelas de apoio">
            <div class="sidebar-head">${sessionModules.tabelas.length} Tabelas + Siglas &amp; Sinônimos</div>
            <div class="sidebar-list">${sidebarHTML}</div>
          </aside>
          <section class="module-panel" aria-label="${esc(titulo)}">
            <div class="module-header">
              <h2>${esc(titulo)}</h2>
              <input type="text" id="mod-filter" class="filter-input" value="${esc(filter)}" placeholder="Filtrar nesta tabela..." />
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

      elStage.querySelectorAll("[data-mod-slug]").forEach((btn) =>
        btn.addEventListener("click", () => renderModuleTabelas(btn.dataset.modKind, btn.dataset.modSlug, "", 1))
      );
      const elFilter = document.getElementById("mod-filter");
      elFilter.addEventListener("input", () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => renderModuleTabelas(kind, slug, elFilter.value, 1), 220);
      });
      document.getElementById("pg-prev")?.addEventListener("click", () => renderModuleTabelas(kind, slug, elFilter.value, data.page - 1));
      document.getElementById("pg-next")?.addEventListener("click", () => renderModuleTabelas(kind, slug, elFilter.value, data.page + 1));
      bindInteractiveTriggers(elStage);
    } catch (err) {
      elStage.innerHTML = `<div class="standby-panel"><h2>Erro ao carregar Tabelas de Apoio</h2><p>${esc(err.message)}. Tente recarregar a página.</p></div>`;
    }
  }

  // Aba IV (Última): Informativos & FAQ
  async function renderModuleProtocolos(mode = activeProtocolMode, filter = "", page = 1) {
    activeProtocolMode = mode;
    elStage.innerHTML = `<div class="standby-panel"><p>Carregando Informativos &amp; FAQ...</p></div>`;

    try {
      const infListHTML = sessionModules.informativos
        .map(
          (inf) => `
        <button type="button" class="sidebar-btn ${mode === `inf:${inf.slug}` ? "is-active" : ""}" data-proto-mode="inf:${esc(inf.slug)}">
          <span>${esc(inf.titulo)}</span>
        </button>`
        )
        .join("");

      const sidebarHTML = `
        <aside class="module-sidebar" aria-label="Índice de informativos e FAQ">
          <div class="sidebar-head">FAQ &amp; ${sessionModules.informativos.length} Informativos</div>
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
              <input type="text" id="proto-filter" class="filter-input" value="${esc(filter)}" placeholder="Filtrar dúvida..." />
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
            <div class="article-body">${(inf.paragrafos || []).map((p) => `<p>${esc(p)}</p>`).join("")}</div>
          </article>`;
      }

      elStage.innerHTML = `<div class="module-layout">${sidebarHTML}${mainHTML}</div>`;
      elStage.querySelectorAll("[data-proto-mode]").forEach((btn) =>
        btn.addEventListener("click", () => renderModuleProtocolos(btn.dataset.protoMode, "", 1))
      );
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
    } catch (err) {
      elStage.innerHTML = `<div class="standby-panel"><h2>Erro ao carregar Protocolos</h2><p>${esc(err.message)}</p></div>`;
    }
  }

  function bindInteractiveTriggers(root) {
    root.querySelectorAll("[data-open-code]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const code = btn.dataset.openCode;
        setView("lab", false);
        elInput.value = code;
        executarBusca(code);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
    root.querySelectorAll("[data-query]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const q = btn.dataset.query;
        setView("lab", false);
        elInput.value = q;
        executarBusca(q);
      });
    });
    root.querySelectorAll("[data-open-reab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setView("reabilitacao", true);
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
      renderStandby();
      return;
    }

    try {
      const res = await apiPost("/api/query", {
        scope: "lab",
        lab: activeLabSlug,
        section: activeLabSection,
        q,
      });

      if (res.type === "cema_result") return renderCemaResult(res);
      if (res.type === "lab_result") return renderLabResult(res);
      if (res.type === "lab_search") return renderLabTextMatches(res);
      if (res.type === "lab_partial") {
        elStage.innerHTML = `
          <article class="dossier-card">
            <div class="dossier-block">
              <div class="block-head">
                <h3>Códigos em ${esc(res.lab_nome || "Hospital CEMA")} contendo "${esc(res.digits)}"</h3>
                <span class="block-count">${res.suggestions.length}</span>
              </div>
              ${
                res.suggestions.length
                  ? res.suggestions
                      .map(
                        (s) => `
                      <button type="button" class="result-link-btn" data-open-code="${esc(s.code)}">
                        <div class="badge-row">
                          <span class="code-pill">${esc(s.code)}</span>
                          ${s.secao ? `<span class="tag-pill">${esc(s.secao)}</span>` : ""}
                        </div>
                        <span class="ledger-title">${esc(s.nome)}</span>
                      </button>`
                      )
                      .join("")
                  : `<p class="unit-guidance">Nenhum código com "${esc(res.digits)}" consta neste laboratório.</p>`
              }
            </div>
          </article>`;
        bindInteractiveTriggers(elStage);
      }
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

    elCommandStage.hidden = view !== "lab";

    if (!refreshContent) return;
    if (view === "reabilitacao") return renderReabilitacao(activeReabSub, "");
    if (view === "tabelas") return renderModuleTabelas("tabela", activeTabelaSlug, "", 1);
    if (view === "protocolos") return renderModuleProtocolos(activeProtocolMode, "", 1);
    if (elInput.value.trim()) return executarBusca(elInput.value);
    renderStandby();
  }

  elLabFilter.addEventListener("input", () => renderLabChips(elLabFilter.value));

  document.querySelectorAll("[data-set-theme]").forEach((btn) =>
    btn.addEventListener("click", () => aplicarTema(btn.dataset.setTheme))
  );
  document.querySelectorAll("[data-set-font]").forEach((btn) =>
    btn.addEventListener("click", () => aplicarFonte(btn.dataset.setFont))
  );
  document.querySelectorAll("[data-view]").forEach((btn) =>
    btn.addEventListener("click", () => setView(btn.dataset.view, true))
  );

  elInput.addEventListener("input", () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => executarBusca(elInput.value), 160);
  });
  elLimpar.addEventListener("click", () => {
    elInput.value = "";
    executarBusca("");
    elInput.focus();
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      setView("lab", false);
      elInput.focus();
      elInput.select();
    } else if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      setView("lab", false);
      elInput.focus();
    } else if (e.key === "Escape" && document.activeElement === elInput && elInput.value) {
      elInput.value = "";
      executarBusca("");
    }
  });

  aplicarTema(localStorage.getItem(STORAGE_THEME) || "light");
  aplicarFonte(localStorage.getItem(STORAGE_FONT) || "100");

  initSession().catch(() => {
    elStats.textContent = "Erro ao conectar à base segura";
  });
})();
