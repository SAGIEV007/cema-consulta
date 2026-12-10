(() => {
  "use strict";

  const STORAGE_THEME = "cema_theme";
  const STORAGE_FONT = "cema_font";

  let baseDados = null;

  const elInput = document.getElementById("busca-tuss");
  const elLimpar = document.getElementById("btn-limpar");
  const elResultado = document.getElementById("resultado");
  const elEmptyHTML = document.getElementById("empty-state").outerHTML;
  const elSrStatus = document.getElementById("sr-status");
  const elStats = document.getElementById("meta-stats");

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

  function renderCardUnidade(nomeUnidade, itens, temAmbNoLivro, ehSbc) {
    let cls = "is-sup";
    let status = "Não localizado — enviar à supervisão";
    let orientacao = "Não dê negativa direta. Encaminhe para a supervisão.";

    if (itens.length > 0) {
      cls = "is-ok";
      status = "Consta no contrato";
      orientacao = "Confira se a descrição bate com o pedido médico e lance o código TUSS normalmente.";
    } else if (temAmbNoLivro) {
      cls = "is-amb";
      status = "Liberado se bater com AMB 92";
      orientacao = "Não está na aba da unidade, mas tem equivalente AMB 92 abaixo. Se o nome do exame no pedido médico bater com algum item da AMB 92, lance o código TUSS normalmente.";
      if (ehSbc) {
        orientacao += " (Em SBC, confirmar com a chefia se cirurgias/internações entram via AMB 92.)";
      }
    }

    const listaItens = itens.length
      ? `<ul class="item-list">
          ${itens
            .map(
              (it) => `
            <li class="item-row">
              ${it.g ? `<div class="item-meta">${escaparHTML(it.g)}${it.m ? ` · Pacote: ${escaparHTML(it.m)}` : ""}</div>` : ""}
              <div class="item-desc">${escaparHTML(it.n)}</div>
            </li>`
            )
            .join("")}
        </ul>`
      : "";

    return `
      <div class="unit-card">
        <div class="unit-card-head ${cls}">
          <span class="unit-name">${escaparHTML(nomeUnidade)}</span>
          <span class="unit-status">${escaparHTML(status)}</span>
        </div>
        <div class="unit-card-body">
          <div>${escaparHTML(orientacao)}</div>
          ${listaItens}
        </div>
      </div>`;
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
        <div class="empty-state">
          <h2>Continue digitando o código TUSS</h2>
          <p>Código parcial informado: <strong>${escaparHTML(codigo)}</strong> (os códigos TUSS têm 8 dígitos).</p>
        </div>`;
      return;
    }

    const reg = baseDados.codigos[codigo];

    if (!reg) {
      elResultado.innerHTML = `
        <article class="result-card">
          <div class="verdict-banner is-sup">
            <span class="verdict-title">NÃO LOCALIZADO NA BASE DO CEMA — ENCAMINHAR À SUPERVISÃO</span>
            <span class="verdict-sub">Não dê negativa direta. O código ${escaparHTML(codigo)} não consta em Belém, nem em São Bernardo, nem no De-Para AMB 92.</span>
          </div>
          <div class="result-body">
            <div class="code-header">
              <div>
                <span class="code-label">Código consultado</span>
                <span class="code-value">${escaparHTML(codigo)}</span>
              </div>
            </div>
          </div>
        </article>`;
      elSrStatus.textContent = `Código ${codigo} não localizado. Encaminhar à supervisão.`;
      return;
    }

    const itensBelem = reg.b || [];
    const itensSbc = reg.s || [];
    const ambs = reg.a || [];
    const temAmbNoLivro = ambs.some((a) => a.l);

    const blocoAlerta = reg.v
      ? `<div class="alert-banner" role="alert">ATENÇÃO DA SUPERVISÃO: ${escaparHTML(reg.v)}</div>`
      : "";

    const cardBelem = renderCardUnidade("Belém (Matriz)", itensBelem, temAmbNoLivro, false);
    const cardSbc = renderCardUnidade("São Bernardo do Campo", itensSbc, temAmbNoLivro, true);

    const htmlAmb = ambs.length
      ? `<div class="detail-block">
          <h3>Equivalência na tabela AMB 92 (${ambs.length} ${ambs.length === 1 ? "opção" : "opções"})</h3>
          <p class="amb-guide">
            <strong>Como usar:</strong> confira se o exame escrito no pedido médico corresponde a ${ambs.length === 1 ? "esta descrição" : "uma destas descrições"} da AMB 92.
            Se corresponder, <strong>lance no sistema o código TUSS ${escaparHTML(codigo)}</strong> (nunca lance o código AMB 92).
          </p>
          <ul class="item-list">
            ${ambs
              .map(
                (a) => `
              <li class="item-row">
                <div class="item-desc">
                  <span class="amb-code">${escaparHTML(a.c)}</span>
                  <span>${escaparHTML(a.d)}</span>
                </div>
              </li>`
              )
              .join("")}
          </ul>
        </div>`
      : `<div class="detail-block">
          <h3>Equivalência na tabela AMB 92</h3>
          <p class="other-unit-note">Sem correspondência na tabela De-Para AMB 92.</p>
        </div>`;

    elResultado.innerHTML = `
      <article class="result-card">
        ${blocoAlerta}
        <div class="result-body">
          <div class="code-header">
            <div>
              <span class="code-label">Código TUSS para lançar no sistema</span>
              <span class="code-value">${escaparHTML(codigo)}</span>
              <button type="button" class="copy-btn" id="btn-copiar" data-copy="${escaparHTML(codigo)}">Copiar TUSS</button>
              <p class="tuss-name">${escaparHTML(reg.n)}</p>
            </div>
          </div>

          <div class="detail-block">
            <h3>Status nas duas unidades do CEMA</h3>
            <div class="units-grid">
              ${cardBelem}
              ${cardSbc}
            </div>
          </div>

          ${htmlAmb}
        </div>
      </article>`;

    const btnCopiar = document.getElementById("btn-copiar");
    if (btnCopiar) {
      btnCopiar.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(codigo);
          btnCopiar.textContent = "Copiado!";
          setTimeout(() => {
            btnCopiar.textContent = "Copiar TUSS";
          }, 1500);
        } catch {
          btnCopiar.textContent = codigo;
        }
      });
    }

    const sBelem = itensBelem.length ? "Consta em Belém" : temAmbNoLivro ? "Belém via AMB 92" : "Belém supervisão";
    const sSbc = itensSbc.length ? "Consta em SBC" : temAmbNoLivro ? "SBC via AMB 92" : "SBC supervisão";
    elSrStatus.textContent = `${codigo}, ${reg.n}. ${sBelem}. ${sSbc}.`;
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
      elStats.textContent = `${m.total_tuss.toLocaleString("pt-BR")} TUSS · ${m.total_belem} Belém · ${m.total_sbc} SBC`;
      if (elInput.value.trim()) {
        consultar(elInput.value);
      }
    })
    .catch(() => {
      elStats.textContent = "Erro ao carregar base";
    });
})();
