(() => {
  "use strict";

  const STORAGE_THEME = "cema_theme";
  const STORAGE_FONT = "cema_font";
  const STORAGE_UNIT = "cema_unit";

  let baseDados = null;
  let unidadeAtual = localStorage.getItem(STORAGE_UNIT) || "b";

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

  function aplicarUnidade(unidade) {
    unidadeAtual = unidade === "s" ? "s" : "b";
    localStorage.setItem(STORAGE_UNIT, unidadeAtual);
    document.querySelectorAll("[data-unit]").forEach((btn) => {
      const ativo = btn.dataset.unit === unidadeAtual;
      btn.classList.toggle("is-active", ativo);
      btn.setAttribute("aria-checked", String(ativo));
    });
    if (elInput.value.trim()) {
      consultar(elInput.value);
    }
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
    const nomeUnidade = unidadeAtual === "b" ? "Belém (Matriz)" : "São Bernardo do Campo";
    const outraUnidade = unidadeAtual === "b" ? "s" : "b";
    const nomeOutra = outraUnidade === "b" ? "Belém (Matriz)" : "São Bernardo do Campo";

    if (!reg) {
      elResultado.innerHTML = `
        <article class="result-card">
          <div class="verdict-banner is-sup">
            <span class="verdict-title">NÃO LOCALIZADO NA BASE DO CEMA — ENCAMINHAR À SUPERVISÃO</span>
            <span class="verdict-sub">Não dê negativa direta. O código ${escaparHTML(codigo)} não consta nas abas do contrato nem no De-Para AMB 92.</span>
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

    const itensUnidade = reg[unidadeAtual] || [];
    const itensOutra = reg[outraUnidade] || [];
    const ambs = reg.a || [];
    const temAmbNoLivro = ambs.some((a) => a.l);

    let classeVeredicto = "is-sup";
    let tituloVeredicto = "NÃO LOCALIZADO — ENCAMINHAR À SUPERVISÃO";
    let subVeredicto = "Não dê negativa direta. Encaminhe o pedido para a supervisão.";

    if (itensUnidade.length > 0) {
      classeVeredicto = "is-ok";
      tituloVeredicto = `CONSTA NO CONTRATO — ${nomeUnidade.toUpperCase()}`;
      subVeredicto = "Confira a descrição abaixo com o pedido médico e lance o código TUSS normalmente.";
    } else if (temAmbNoLivro) {
      classeVeredicto = "is-amb";
      tituloVeredicto = `NÃO CONSTA NA ABA DE ${nomeUnidade.toUpperCase()}, MAS TEM AMB 92`;
      subVeredicto = "Confira o procedimento da AMB 92 abaixo com o pedido médico; se corresponder, lance o código TUSS normalmente.";
      if (unidadeAtual === "s") {
        subVeredicto += " (Em SBC, confirme com a supervisão se cirurgias/internações entram via AMB 92.)";
      }
    }

    const blocoAlerta = reg.v
      ? `<div class="alert-banner" role="alert">ATENÇÃO DA SUPERVISÃO: ${escaparHTML(reg.v)}</div>`
      : "";

    const htmlUnidade = itensUnidade.length
      ? `<div class="detail-block">
          <h3>Registro na aba ${escaparHTML(nomeUnidade)} (${itensUnidade.length})</h3>
          <ul class="item-list">
            ${itensUnidade
              .map(
                (it) => `
              <li class="item-row">
                ${it.g ? `<div class="item-meta">${escaparHTML(it.g)}${it.m ? ` · Pacote: ${escaparHTML(it.m)}` : ""}</div>` : ""}
                <div class="item-desc">${escaparHTML(it.n)}</div>
              </li>`
              )
              .join("")}
          </ul>
          ${
            itensOutra.length > 0
              ? `<p class="other-unit-note">Também consta em ${escaparHTML(nomeOutra)} (${itensOutra.length} registro${itensOutra.length > 1 ? "s" : ""}).</p>`
              : `<p class="other-unit-note">Não consta diretamente na aba de ${escaparHTML(nomeOutra)}.</p>`
          }
        </div>`
      : `<div class="detail-block">
          <h3>Registro nas abas das unidades</h3>
          <p class="other-unit-note">
            Não consta diretamente na aba de <strong>${escaparHTML(nomeUnidade)}</strong>.
            ${
              itensOutra.length > 0
                ? `Consta diretamente em <strong>${escaparHTML(nomeOutra)}</strong> (${itensOutra.length} registro${itensOutra.length > 1 ? "s" : ""}).`
                : `Também não consta diretamente em ${escaparHTML(nomeOutra)}.`
            }
          </p>
        </div>`;

    const htmlAmb = ambs.length
      ? `<div class="detail-block">
          <h3>Conversão AMB 92 (${ambs.length})</h3>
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
          <h3>Conversão AMB 92</h3>
          <p class="other-unit-note">Sem correspondência na tabela De-Para AMB 92.</p>
        </div>`;

    elResultado.innerHTML = `
      <article class="result-card">
        <div class="verdict-banner ${classeVeredicto}">
          <span class="verdict-title">${escaparHTML(tituloVeredicto)}</span>
          <span class="verdict-sub">${escaparHTML(subVeredicto)}</span>
        </div>
        ${blocoAlerta}
        <div class="result-body">
          <div class="code-header">
            <div>
              <span class="code-label">Código TUSS</span>
              <span class="code-value">${escaparHTML(codigo)}</span>
              <button type="button" class="copy-btn" id="btn-copiar" data-copy="${escaparHTML(codigo)}">Copiar código</button>
              <p class="tuss-name">${escaparHTML(reg.n)}</p>
            </div>
          </div>
          ${htmlUnidade}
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
            btnCopiar.textContent = "Copiar código";
          }, 1500);
        } catch {
          btnCopiar.textContent = codigo;
        }
      });
    }

    elSrStatus.textContent = `${codigo}: ${tituloVeredicto}. ${reg.n}`;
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
  document.querySelectorAll("[data-unit]").forEach((btn) => {
    btn.addEventListener("click", () => aplicarUnidade(btn.dataset.unit));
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
  aplicarUnidade(unidadeAtual);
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
