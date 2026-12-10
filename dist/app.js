(() => {
  "use strict";

  const STORAGE_THEME = "cema_theme";
  const STORAGE_FONT = "cema_font";
  const MAX_RECENTES = 5;

  let baseDados = null;
  const recentes = [];

  const elInput = document.getElementById("busca-tuss");
  const elLimpar = document.getElementById("btn-limpar");
  const elResultado = document.getElementById("resultado");
  const elEmptyHTML = document.getElementById("empty-state").outerHTML;
  const elSrStatus = document.getElementById("sr-status");
  const elStats = document.getElementById("meta-stats");
  const elRecentesWrap = document.getElementById("recentes-wrap");
  const elRecentesList = document.getElementById("recentes-list");

  function aplicarTema(tema) {
    document.documentElement.setAttribute("data-theme", tema);
    localStorage.setItem(STORAGE_THEME, tema);
    document.querySelectorAll("[data-set-theme]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.setTheme === tema));
    });
  }

  function aplicarFonte(tamanho) {
    document.documentElement.setAttribute("data-font", tamanho);
    localStorage.setItem(STORAGE_FONT, tamanho);
    document.querySelectorAll("[data-set-font]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.setFont === tamanho));
    });
  }

  function normalizarCodigo(valor) {
    const digitos = String(valor || "").replace(/\D/g, "");
    if (!digitos) return "";
    if (digitos.length < 8 && baseDados) {
      const padded = digitos.padStart(8, "0");
      if (baseDados.codigos[padded]) return padded;
    }
    return digitos;
  }

  function escaparHTML(texto) {
    const div = document.createElement("div");
    div.textContent = texto == null ? "" : String(texto);
    return div.innerHTML;
  }

  function registrarRecente(codigo) {
    const idx = recentes.indexOf(codigo);
    if (idx !== -1) recentes.splice(idx, 1);
    recentes.unshift(codigo);
    if (recentes.length > MAX_RECENTES) recentes.pop();

    elRecentesWrap.hidden = recentes.length === 0;
    elRecentesList.innerHTML = recentes
      .map(
        (c) =>
          `<button type="button" class="recent-chip" data-recent="${escaparHTML(c)}">${escaparHTML(c)}</button>`
      )
      .join("");

    elRecentesList.querySelectorAll("[data-recent]").forEach((btn) => {
      btn.addEventListener("click", () => {
        elInput.value = btn.dataset.recent;
        consultar(elInput.value);
        elInput.focus();
      });
    });
  }

  function renderUnidadeColuna(indiceRomano, nomeUnidade, itens, temAmbNoLivro, ehSbc) {
    let cls = "is-sup";
    let status = "Não localizado — enviar à supervisão";
    let orientacao =
      "Não dê negativa direta. Encaminhe o pedido para análise da supervisão.";

    if (itens.length > 0) {
      cls = "is-ok";
      status = "Consta no contrato da unidade";
      orientacao =
        "Confira se a descrição abaixo corresponde ao pedido médico e lance o código TUSS normalmente.";
    } else if (temAmbNoLivro) {
      cls = "is-amb";
      status = "Liberado mediante conferência AMB 92";
      orientacao =
        "Não consta na aba da unidade, mas possui equivalente no Livro AMB 92 abaixo. Batendo com o pedido médico, lance o código TUSS normalmente.";
      if (ehSbc) {
        orientacao +=
          " (Em SBC, confirmar com a chefia se cirurgias e internações também seguem a AMB 92.)";
      }
    }

    const listaItens = itens.length
      ? `<ul class="contract-items">
          ${itens
            .map(
              (it) => `
            <li class="contract-item">
              ${
                it.g
                  ? `<div class="contract-meta">${escaparHTML(it.g)}${
                      it.m ? ` · Pacote: ${escaparHTML(it.m)}` : ""
                    }</div>`
                  : ""
              }
              <div class="contract-name">${escaparHTML(it.n)}</div>
            </li>`
            )
            .join("")}
        </ul>`
      : "";

    return `
      <section class="unit-column" aria-label="${escaparHTML(nomeUnidade)}">
        <div class="unit-verdict ${cls}">
          <span class="unit-label">${escaparHTML(indiceRomano)} · ${escaparHTML(nomeUnidade)}</span>
          <span class="unit-headline">${escaparHTML(status)}</span>
        </div>
        <p class="unit-guidance">${escaparHTML(orientacao)}</p>
        ${listaItens}
      </section>`;
  }

  function consultar(valorBruto) {
    if (!baseDados) return;
    const codigo = normalizarCodigo(valorBruto);
    elLimpar.hidden = !valorBruto.trim();

    if (!codigo) {
      elResultado.innerHTML = elEmptyHTML;
      vincularExemplos();
      elSrStatus.textContent = "";
      return;
    }

    if (codigo.length < 5) {
      elResultado.innerHTML = `
        <div class="standby-panel">
          <span class="section-tag">Entrada Parcial</span>
          <h2>Continue digitando o código TUSS</h2>
          <p>Dígitos informados: <strong>${escaparHTML(codigo)}</strong> (o padrão TUSS completo possui 8 dígitos).</p>
        </div>`;
      return;
    }

    const reg = baseDados.codigos[codigo];

    if (!reg) {
      elResultado.innerHTML = `
        <article class="dossier-card">
          <div class="supervision-alert" role="status">
            <span class="alert-kicker">Resultado · Sem ocorrência na base CEMA</span>
            <span class="alert-body">
              Não dê negativa direta. O código <strong>${escaparHTML(codigo)}</strong> não consta em Belém,
              em São Bernardo do Campo nem na tabela De-Para AMB 92 — encaminhe para a supervisão.
            </span>
          </div>
          <div class="dossier-head">
            <div class="tuss-identity">
              <span class="section-tag">Código Consultado</span>
              <div class="tuss-code-row">
                <span class="tuss-code-display">${escaparHTML(codigo)}</span>
              </div>
            </div>
          </div>
        </article>`;
      elSrStatus.textContent = `Código ${codigo} não localizado na base CEMA. Encaminhar à supervisão.`;
      return;
    }

    registrarRecente(codigo);

    const itensBelem = reg.b || [];
    const itensSbc = reg.s || [];
    const ambs = reg.a || [];
    const temAmbNoLivro = ambs.some((a) => a.l);

    const blocoAlerta = reg.v
      ? `<div class="supervision-alert" role="alert">
          <span class="alert-kicker">Ressalva da Supervisão</span>
          <span class="alert-body">${escaparHTML(reg.v)}</span>
        </div>`
      : "";

    const colBelem = renderUnidadeColuna("I", "Belém — Matriz", itensBelem, temAmbNoLivro, false);
    const colSbc = renderUnidadeColuna("II", "São Bernardo do Campo", itensSbc, temAmbNoLivro, true);

    const htmlAmb = ambs.length
      ? `<section class="amb-section" aria-label="Equivalência na tabela AMB 92">
          <div class="amb-head">
            <h3>III · Equivalência na Tabela AMB 92</h3>
            <span class="amb-count">${ambs.length} ${ambs.length === 1 ? "correspondência" : "correspondências"}</span>
          </div>
          <p class="amb-rule-callout">
            <strong>Regra de lançamento:</strong> confira se o exame no pedido médico corresponde a
            ${ambs.length === 1 ? "esta descrição" : "uma destas descrições"} da AMB 92.
            Havendo correspondência, <strong>lance no sistema o código TUSS ${escaparHTML(codigo)}</strong>
            — nunca lance o código AMB 92.
          </p>
          <ul class="amb-ledger">
            ${ambs
              .map(
                (a) => `
              <li class="amb-row">
                <span class="amb-code-tag">${escaparHTML(a.c)}</span>
                <span class="amb-desc">${escaparHTML(a.d)}</span>
              </li>`
              )
              .join("")}
          </ul>
        </section>`
      : `<section class="amb-section" aria-label="Equivalência na tabela AMB 92">
          <div class="amb-head">
            <h3>III · Equivalência na Tabela AMB 92</h3>
          </div>
          <p class="empty-amb">Sem correspondência registrada na tabela De-Para AMB 92.</p>
        </section>`;

    elResultado.innerHTML = `
      <article class="dossier-card">
        ${blocoAlerta}
        <div class="dossier-head">
          <div class="tuss-identity">
            <span class="section-tag">Código TUSS para Lançamento</span>
            <div class="tuss-code-row">
              <span class="tuss-code-display">${escaparHTML(codigo)}</span>
              <button type="button" class="copy-trigger" id="btn-copiar">Copiar TUSS</button>
            </div>
            <h2 class="tuss-official-title">${escaparHTML(reg.n)}</h2>
          </div>
        </div>

        <div class="units-dossier">
          ${colBelem}
          ${colSbc}
        </div>

        ${htmlAmb}
      </article>`;

    const btnCopiar = document.getElementById("btn-copiar");
    if (btnCopiar) {
      btnCopiar.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(codigo);
          btnCopiar.textContent = "Copiado";
          setTimeout(() => {
            btnCopiar.textContent = "Copiar TUSS";
          }, 1500);
        } catch {
          btnCopiar.textContent = codigo;
        }
      });
    }

    const sBelem = itensBelem.length ? "Consta em Belém" : temAmbNoLivro ? "Belém via AMB 92" : "Belém supervisão";
    const sSbc = itensSbc.length ? "Consta em São Bernardo" : temAmbNoLivro ? "São Bernardo via AMB 92" : "São Bernardo supervisão";
    elSrStatus.textContent = `Código ${codigo}, ${reg.n}. ${sBelem}. ${sSbc}.`;
  }

  function vincularExemplos() {
    document.querySelectorAll("[data-example]").forEach((btn) => {
      btn.addEventListener("click", () => {
        elInput.value = btn.dataset.example;
        consultar(elInput.value);
        elInput.focus();
      });
    });
  }

  document.querySelectorAll("[data-set-theme]").forEach((btn) => {
    btn.addEventListener("click", () => aplicarTema(btn.dataset.setTheme));
  });
  document.querySelectorAll("[data-set-font]").forEach((btn) => {
    btn.addEventListener("click", () => aplicarFonte(btn.dataset.setFont));
  });

  elInput.addEventListener("input", () => consultar(elInput.value));
  elLimpar.addEventListener("click", () => {
    elInput.value = "";
    consultar("");
    elInput.focus();
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      elInput.focus();
      elInput.select();
    } else if (e.key === "/" && document.activeElement !== elInput) {
      e.preventDefault();
      elInput.focus();
    } else if (e.key === "Escape" && document.activeElement === elInput && elInput.value) {
      elInput.value = "";
      consultar("");
    }
  });

  aplicarTema(localStorage.getItem(STORAGE_THEME) || "light");
  aplicarFonte(localStorage.getItem(STORAGE_FONT) || "100");
  vincularExemplos();

  fetch("data.json")
    .then((r) => r.json())
    .then((json) => {
      baseDados = json;
      const m = json.meta;
      elStats.textContent = `${m.total_tuss.toLocaleString("pt-BR")} TUSS · ${m.total_belem} BELÉM · ${m.total_sbc} SBC · ${m.total_livro.toLocaleString("pt-BR")} AMB 92`;
      if (elInput.value.trim()) {
        consultar(elInput.value);
      }
    })
    .catch(() => {
      elStats.textContent = "Falha ao carregar base contratual";
    });
})();
