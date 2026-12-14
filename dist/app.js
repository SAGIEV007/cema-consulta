(()=>{(()=>{"use strict";let x="cema_theme",I="cema_font",A="",k=null,E={tabelas:[],informativos:[]},C="unified",v="fisio-multi",M="faq",S=null,b=[],m=document.getElementById("omnibox"),j=document.getElementById("btn-limpar"),r=document.getElementById("stage"),q=document.getElementById("sr-status"),F=document.getElementById("meta-stats"),_=document.getElementById("command-stage"),D=document.getElementById("recentes-wrap"),N=document.getElementById("recentes-list");function e(a){let s=document.createElement("div");return s.textContent=a==null?"":String(a),s.innerHTML}function H(a){document.documentElement.setAttribute("data-theme",a),localStorage.setItem(x,a),document.querySelectorAll("[data-set-theme]").forEach(s=>{s.setAttribute("aria-pressed",String(s.dataset.setTheme===a))})}function O(a){document.documentElement.setAttribute("data-font",a),localStorage.setItem(I,a),document.querySelectorAll("[data-set-font]").forEach(s=>{s.setAttribute("aria-pressed",String(s.dataset.setFont===a))})}async function L(){let a=await fetch("/api/session",{credentials:"same-origin"});if(!a.ok)throw new Error("Sessão recusada");let s=await a.json();A=s.token,k=s.meta,E=s.modules,E.tabelas.length>0&&!E.tabelas.some(c=>c.slug===v)&&(v=E.tabelas[0].slug);let o=k;F.textContent=`${o.total_codigos.toLocaleString("pt-BR")} CÓDIGOS · ${o.total_tabelas} TABELAS · ${o.total_faq} FAQ · ${o.total_informativos} INFORMATIVOS`}async function w(a,s){A||await L();let o=await fetch(a,{method:"POST",headers:{"Content-Type":"application/json","X-Session-Token":A},body:JSON.stringify(s)});if(o.status===403&&(await L(),o=await fetch(a,{method:"POST",headers:{"Content-Type":"application/json","X-Session-Token":A},body:JSON.stringify(s)})),!o.ok)throw new Error(`Erro ${o.status}`);return o.json()}function U(a){let s=b.indexOf(a);s!==-1&&b.splice(s,1),b.unshift(a),b.length>5&&b.pop(),D.hidden=b.length===0,N.innerHTML=b.map(o=>`<button type="button" class="recent-chip" data-open-code="${e(o)}">${e(o)}</button>`).join(""),f(N)}function P(a,s,o,c,l){let p="is-sup",u="Não localizado — enviar à supervisão",i="Não dê negativa direta. Encaminhe o pedido para análise da supervisão.";o.length>0?(p="is-ok",u="Consta no contrato da unidade",i="Confira se a descrição corresponde ao pedido médico e lance o código TUSS normalmente."):c&&(p="is-amb",u="Liberado mediante conferência AMB 92",i="Não consta na aba da unidade, mas possui equivalente no Livro AMB 92 abaixo. Batendo com o pedido médico, lance o código TUSS normalmente.",l&&(i+=" (Em SBC, confirmar com a chefia se cirurgias/internações seguem AMB 92.)"));let n=o.length?`<ul class="ledger-list">
          ${o.map(d=>`
            <li class="ledger-item">
              ${d.g?`<div class="ledger-meta">${e(d.g)}${d.m?` · Pacote: ${e(d.m)}`:""}</div>`:""}
              <div class="ledger-title">${e(d.n)}</div>
            </li>`).join("")}
        </ul>`:"";return`
      <section class="unit-column" aria-label="${e(s)}">
        <div class="unit-verdict ${p}">
          <span class="unit-label">${e(a)} · ${e(s)}</span>
          <span class="unit-headline">${e(u)}</span>
        </div>
        <p class="unit-guidance">${e(i)}</p>
        ${n}
      </section>`}function R(a){U(a.code);let s=a.cema,o=s?s.a||[]:[],c=o.some(t=>t.l),l=s&&s.v?`<div class="supervision-alert" role="alert">
            <span class="alert-kicker">Ressalva da Supervisão · CEMA</span>
            <span class="alert-body">${e(s.v)}</span>
          </div>`:"",p=a.cockpit&&a.cockpit.length?`<div class="cockpit-aliases">
            <strong>Nome no Cockpit &amp; MedCrew:</strong> ${e(a.cockpit.join("  |  "))}
          </div>`:"",u=s?`<div class="units-dossier">
          ${P("I","Belém — Matriz",s.b||[],c,!1)}
          ${P("II","São Bernardo do Campo",s.s||[],c,!0)}
        </div>
        <section class="dossier-block" aria-label="Equivalência AMB 92">
          <div class="block-head">
            <h3>III · Equivalência na Tabela AMB 92 (CEMA)</h3>
            <span class="block-count">${o.length} ${o.length===1?"correspondência":"correspondências"}</span>
          </div>
          ${o.length?`<p class="amb-rule-callout">
                  <strong>Regra de lançamento:</strong> confira se o exame no pedido médico corresponde a uma destas descrições da AMB 92.
                  Se corresponder, <strong>lance no sistema o código TUSS ${e(a.code)}</strong> — nunca lance o código AMB 92.
                </p>
                <ul class="ledger-list">
                  ${o.map(t=>`
                    <li class="amb-row">
                      <span class="code-pill">${e(t.c)}</span>
                      <span>${e(t.d)}</span>
                    </li>`).join("")}
                </ul>`:'<p class="unit-guidance">Sem correspondência na tabela De-Para AMB 92.</p>'}
        </section>`:"",i=a.especiais&&a.especiais.length?`<section class="dossier-block" aria-label="Tabelas especiais">
            <div class="block-head">
              <h3>Presença em Tabelas Especiais</h3>
              <span class="block-count">${a.especiais.length} ${a.especiais.length===1?"aba":"abas"}</span>
            </div>
            <ul class="ledger-list">
              ${a.especiais.map(t=>`
                <li class="ledger-item">
                  <div class="badge-row">
                    <button type="button" class="code-pill" data-open-table="${e(t.slug)}">${e(t.titulo)}</button>
                  </div>
                  <div class="ledger-title">${e(t.desc)}</div>
                  ${t.extra?`<div class="ledger-extra">${e(t.extra)}</div>`:""}
                </li>`).join("")}
            </ul>
          </section>`:"",n=a.sinonimos&&a.sinonimos.length?`<section class="dossier-block" aria-label="Sinônimos">
            <div class="block-head">
              <h3>Sinônimos &amp; Nomes Comuns</h3>
              <span class="block-count">${a.sinonimos.length}</span>
            </div>
            <ul class="ledger-list">
              ${a.sinonimos.map(t=>`
                <li class="ledger-item">
                  <div class="ledger-title">${e(t.s)}</div>
                  <div class="ledger-extra">${e(t.e)}</div>
                </li>`).join("")}
            </ul>
          </section>`:"",d=a.faqs&&a.faqs.length||a.informativos&&a.informativos.length?`<section class="dossier-block" aria-label="Protocolos e Dúvidas ligados ao código">
            <div class="block-head">
              <h3>Protocolos &amp; Dúvidas Frequentes Relacionadas</h3>
            </div>
            <ul class="ledger-list">
              ${(a.faqs||[]).map(t=>`
                <li class="ledger-item">
                  <div class="ledger-meta">FAQ #${e(t.id)}</div>
                  <div class="ledger-title">${e(t.q)}</div>
                  <div class="ledger-extra">${e(t.a)}</div>
                </li>`).join("")}
              ${(a.informativos||[]).map(t=>`
                <li class="ledger-item">
                  <button type="button" class="result-link-btn" data-open-inf="${e(t.slug)}">
                    <span class="tag-pill">${e(t.categoria)}</span>
                    <span class="ledger-title">${e(t.titulo)}</span>
                    <span class="ledger-extra">${e(t.resumo)}</span>
                  </button>
                </li>`).join("")}
            </ul>
          </section>`:"";r.innerHTML=`
      <article class="dossier-card">
        ${l}
        <div class="dossier-head">
          <span class="section-tag">Dossiê 360° · Código TUSS</span>
          <div class="tuss-code-row">
            <span class="tuss-code-display">${e(a.code)}</span>
            <button type="button" class="copy-trigger" id="btn-copiar">Copiar TUSS</button>
          </div>
          <h2 class="tuss-official-title">${e(a.nome)}</h2>
          ${p}
        </div>
        ${u}
        ${i}
        ${n}
        ${d}
      </article>`;let g=document.getElementById("btn-copiar");g&&g.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(a.code),g.textContent="Copiado",setTimeout(()=>g.textContent="Copiar TUSS",1500)}catch{g.textContent=a.code}}),f(r),q.textContent=`Código ${a.code}, ${a.nome}.`}function Q(a){let s=a.results,o=s.siglas.length+s.codigos.length+s.tabelas.length+s.faq.length+s.informativos.length;if(!o){r.innerHTML=`
        <div class="standby-panel">
          <span class="section-tag">Sem Resultados</span>
          <h2>Nenhum registro encontrado para "${e(a.q)}"</h2>
          <p>Tente buscar pelo código TUSS de 8 dígitos, por uma sigla (ex.: OCT, EAS, HLA) ou por um termo mais curto.</p>
        </div>`,q.textContent=`Nenhum resultado para ${a.q}.`;return}let c=s.siglas.length?`<article class="dossier-card">
          <div class="dossier-block">
            <div class="block-head">
              <h3>Siglas Encontradas</h3>
              <span class="block-count">${s.siglas.length}</span>
            </div>
            <ul class="ledger-list">
              ${s.siglas.map(n=>`
                <li class="amb-row">
                  <span class="code-pill">${e(n.s)}</span>
                  <span>${e(n.d)}</span>
                </li>`).join("")}
            </ul>
          </div>
        </article>`:"",l=s.codigos.length?`<article class="dossier-card">
          <div class="dossier-block">
            <div class="block-head">
              <h3>Exames &amp; Códigos TUSS</h3>
              <span class="block-count">${s.codigos.length} principais</span>
            </div>
            <div>
              ${s.codigos.map(n=>`
                <button type="button" class="result-link-btn" data-open-code="${e(n.code)}">
                  <div class="badge-row">
                    <span class="code-pill">${e(n.code)}</span>
                    ${n.em_belem?'<span class="tag-pill">CEMA Belém</span>':""}
                    ${n.em_sbc?'<span class="tag-pill">CEMA SBC</span>':""}
                    ${n.especiais.slice(0,2).map(d=>`<span class="tag-pill">${e(d)}</span>`).join("")}
                  </div>
                  <span class="ledger-title">${e(n.nome)}</span>
                  ${n.sinonimo?`<span class="ledger-extra">Sinônimos: ${e(n.sinonimo)}</span>`:""}
                  ${n.cockpit&&n.cockpit!==n.nome?`<span class="ledger-extra">Cockpit/MedCrew: ${e(n.cockpit)}</span>`:""}
                </button>`).join("")}
            </div>
          </div>
        </article>`:"",p=s.tabelas.length?`<article class="dossier-card">
          <div class="dossier-block">
            <div class="block-head">
              <h3>Tabelas Especiais Relacionadas</h3>
              <span class="block-count">${s.tabelas.length}</span>
            </div>
            <div>
              ${s.tabelas.map(n=>`
                <button type="button" class="result-link-btn" data-open-table="${e(n.slug)}">
                  <div class="badge-row">
                    <span class="tag-pill">${e(n.count)} itens</span>
                  </div>
                  <span class="ledger-title">${e(n.titulo)}</span>
                  <span class="ledger-extra">${e(n.match)}</span>
                </button>`).join("")}
            </div>
          </div>
        </article>`:"",u=s.faq.length?`<article class="dossier-card">
          <div class="dossier-block">
            <div class="block-head">
              <h3>Dúvidas Frequentes</h3>
              <span class="block-count">${s.faq.length}</span>
            </div>
            <ul class="ledger-list">
              ${s.faq.map(n=>`
                <li class="ledger-item">
                  <div class="ledger-meta">FAQ #${e(n.id)}</div>
                  <div class="ledger-title">${e(n.q)}</div>
                  <div class="ledger-extra">${e(n.a)}</div>
                </li>`).join("")}
            </ul>
          </div>
        </article>`:"",i=s.informativos.length?`<article class="dossier-card">
          <div class="dossier-block">
            <div class="block-head">
              <h3>Informativos Operacionais</h3>
              <span class="block-count">${s.informativos.length}</span>
            </div>
            <div>
              ${s.informativos.map(n=>`
                <button type="button" class="result-link-btn" data-open-inf="${e(n.slug)}">
                  <span class="tag-pill">${e(n.categoria)}</span>
                  <span class="ledger-title">${e(n.titulo)}</span>
                  <span class="ledger-extra">${e(n.resumo)}</span>
                </button>`).join("")}
            </div>
          </div>
        </article>`:"";r.innerHTML=`<div class="search-results-stack">${c}${l}${p}${i}${u}</div>`,f(r),q.textContent=`${o} resultados encontrados para ${a.q}.`}function B(){C==="cema"?r.innerHTML=`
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
        </div>`:r.innerHTML=`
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
        </div>`,f(r)}async function $(a="tabela",s=v,o="",c=1){v=a==="tabela"?s:a;let l=await w("/api/module",{kind:a,slug:s,filter:o,page:c}),u=[{kind:"siglas",slug:"siglas",titulo:"Siglas Médicas",count:k?.total_siglas||""},{kind:"sinonimos",slug:"sinonimos",titulo:"Tabela de Sinônimos",count:k?.total_sinonimos||""},...E.tabelas.map(t=>({kind:"tabela",slug:t.slug,titulo:t.titulo,count:t.count}))].map(t=>`
      <button type="button" class="sidebar-btn ${t.slug===v?"is-active":""}" data-mod-kind="${e(t.kind)}" data-mod-slug="${e(t.slug)}">
        <span>${e(t.titulo)}</span>
        <span class="sidebar-count">${e(t.count)}</span>
      </button>`).join(""),i=a==="siglas"?"Siglas Médicas":a==="sinonimos"?"Tabela de Sinônimos":l.titulo,n=l.notas&&l.notas.length?`<div class="notes-box">
            <strong>Regras e alertas da aba:</strong>
            <ul>${l.notas.map(t=>`<li>${e(t)}</li>`).join("")}</ul>
          </div>`:"",d="";a==="siglas"?d=`<ul class="ledger-list">${l.itens.map(t=>`<li class="amb-row"><span class="code-pill">${e(t.s)}</span><span>${e(t.d)}</span></li>`).join("")}</ul>`:a==="sinonimos"?d=`<ul class="ledger-list">${l.itens.map(t=>`
        <li class="ledger-item">
          <div class="badge-row"><button type="button" class="code-pill" data-open-code="${e(t.c)}">${e(t.c)}</button><span class="ledger-extra">${e(t.e)}</span></div>
          <div class="ledger-title">${e(t.s)}</div>
        </li>`).join("")}</ul>`:d=`<ul class="ledger-list">${l.itens.map(t=>`
        <li class="ledger-item">
          <div class="badge-row">
            <button type="button" class="code-pill" data-open-code="${e(t.c)}">${e(t.c)}</button>
            ${t.g?`<span class="tag-pill">${e(t.g)}</span>`:""}
          </div>
          <div class="ledger-title">${e(t.n)}</div>
          ${t.x?`<div class="ledger-extra">${e(t.x)}</div>`:""}
        </li>`).join("")}</ul>`,r.innerHTML=`
      <div class="module-layout">
        <aside class="module-sidebar" aria-label="Índice de tabelas">
          <div class="sidebar-head">22 Tabelas + Siglas &amp; Sinônimos</div>
          <div class="sidebar-list">${u}</div>
        </aside>
        <section class="module-panel" aria-label="${e(i)}">
          <div class="module-header">
            <h2>${e(i)}</h2>
            <input type="text" id="mod-filter" class="filter-input" value="${e(o)}" placeholder="Filtrar nesta tabela..." aria-label="Filtrar nesta tabela" />
          </div>
          ${n}
          ${d||'<p class="unit-guidance">Nenhum item encontrado com esse filtro.</p>'}
          <div class="pagination-bar">
            <span>Total: ${l.total} · Página ${l.page} de ${l.pages}</span>
            <div class="a11y-group">
              <button type="button" class="page-btn" id="pg-prev" ${l.page<=1?"disabled":""}>Anterior</button>
              <button type="button" class="page-btn" id="pg-next" ${l.page>=l.pages?"disabled":""}>Próxima</button>
            </div>
          </div>
        </section>
      </div>`,r.querySelectorAll("[data-mod-slug]").forEach(t=>{t.addEventListener("click",()=>$(t.dataset.modKind,t.dataset.modSlug,"",1))});let g=document.getElementById("mod-filter");g.addEventListener("input",()=>{clearTimeout(S),S=setTimeout(()=>$(a,s,g.value,1),220)}),document.getElementById("pg-prev")?.addEventListener("click",()=>$(a,s,g.value,l.page-1)),document.getElementById("pg-next")?.addEventListener("click",()=>$(a,s,g.value,l.page+1)),f(r)}async function h(a=M,s="",o=1){M=a;let c=E.informativos.map(i=>`
      <button type="button" class="sidebar-btn ${a===`inf:${i.slug}`?"is-active":""}" data-proto-mode="inf:${e(i.slug)}">
        <span>${e(i.titulo)}</span>
      </button>`).join(""),l=`
      <aside class="module-sidebar" aria-label="Índice de protocolos e FAQ">
        <div class="sidebar-head">FAQ &amp; 23 Informativos</div>
        <div class="sidebar-list">
          <button type="button" class="sidebar-btn ${a==="faq"?"is-active":""}" data-proto-mode="faq">
            <span>Dúvidas Frequentes (FAQ)</span>
            <span class="sidebar-count">${k?.total_faq||60}</span>
          </button>
          ${c}
        </div>
      </aside>`,p="";if(a==="faq"){let i=await w("/api/module",{kind:"faq",filter:s,page:o});p=`
        <section class="module-panel" aria-label="Dúvidas Frequentes">
          <div class="module-header">
            <h2>Dúvidas Frequentes</h2>
            <input type="text" id="proto-filter" class="filter-input" value="${e(s)}" placeholder="Filtrar dúvida..." aria-label="Filtrar dúvidas frequentes" />
          </div>
          <ul class="ledger-list">
            ${i.itens.map(n=>`
              <li class="ledger-item">
                <div class="ledger-meta">FAQ #${e(n.id)} ${n.codes.map(d=>`· <button type="button" class="code-pill" data-open-code="${e(d)}">${e(d)}</button>`).join(" ")}</div>
                <div class="ledger-title">${e(n.q)}</div>
                <div class="ledger-extra">${e(n.a)}</div>
              </li>`).join("")}
          </ul>
          <div class="pagination-bar">
            <span>Total: ${i.total} · Página ${i.page} de ${i.pages}</span>
            <div class="a11y-group">
              <button type="button" class="page-btn" id="pg-prev" ${i.page<=1?"disabled":""}>Anterior</button>
              <button type="button" class="page-btn" id="pg-next" ${i.page>=i.pages?"disabled":""}>Próxima</button>
            </div>
          </div>
        </section>`}else{let i=a.replace(/^inf:/,""),n=await w("/api/module",{kind:"informativo",slug:i});p=`
        <article class="module-panel">
          <div class="module-header">
            <div>
              <span class="section-tag">${e(n.categoria)}</span>
              <h2>${e(n.titulo)}</h2>
            </div>
            <button type="button" class="back-btn" data-proto-mode="faq">Ver FAQ</button>
          </div>
          ${n.codes&&n.codes.length?`<div class="badge-row" style="margin-bottom: 1rem;">
                  <span class="a11y-label">Códigos citados:</span>
                  ${n.codes.map(d=>`<button type="button" class="code-pill" data-open-code="${e(d)}">${e(d)}</button>`).join("")}
                </div>`:""}
          <div class="article-body">
            ${(n.paragrafos||[]).map(d=>`<p>${e(d)}</p>`).join("")}
          </div>
        </article>`}r.innerHTML=`<div class="module-layout">${l}${p}</div>`,r.querySelectorAll("[data-proto-mode]").forEach(i=>{i.addEventListener("click",()=>h(i.dataset.protoMode,"",1))});let u=document.getElementById("proto-filter");u&&(u.addEventListener("input",()=>{clearTimeout(S),S=setTimeout(()=>h("faq",u.value,1),220)}),document.getElementById("pg-prev")?.addEventListener("click",()=>{let i=parseInt(r.querySelector(".pagination-bar span").textContent.match(/Página (\d+)/)?.[1]||"1",10);h("faq",u.value,i-1)}),document.getElementById("pg-next")?.addEventListener("click",()=>{let i=parseInt(r.querySelector(".pagination-bar span").textContent.match(/Página (\d+)/)?.[1]||"1",10);h("faq",u.value,i+1)})),f(r)}function f(a){a.querySelectorAll("[data-open-code]").forEach(s=>{s.addEventListener("click",()=>{let o=s.dataset.openCode;y("unified",!1),m.value=o,T(o),window.scrollTo({top:0,behavior:"smooth"})})}),a.querySelectorAll("[data-query]").forEach(s=>{s.addEventListener("click",()=>{let o=s.dataset.query;y("unified",!1),m.value=o,T(o)})}),a.querySelectorAll("[data-open-table]").forEach(s=>{s.addEventListener("click",()=>{y("tabelas",!1),$("tabela",s.dataset.openTable,"",1)})}),a.querySelectorAll("[data-open-inf]").forEach(s=>{s.addEventListener("click",()=>{y("protocolos",!1),h(`inf:${s.dataset.openInf}`,"",1)})})}async function T(a){let s=String(a||"").trim();if(j.hidden=!s,!s)return C==="tabelas"?$("tabela",v,"",1):C==="protocolos"?h(M,"",1):B();try{let c=await w("/api/query",{q:s,scope:C==="cema"?"cema":"all"});if(c.type==="dossier")return R(c.dossier);if(c.type==="not_found_cema"){R(c.dossier);let l=r.querySelector(".dossier-card");if(l){let p=document.createElement("div");p.className="supervision-alert",p.innerHTML=`<span class="alert-kicker">Contrato CEMA · Não consta</span><span class="alert-body">O código <strong>${e(c.code)}</strong> não consta nas abas do CEMA nem no De-Para AMB 92 (encaminhar à supervisão se for pedido para o CEMA), mas aparece na Planilha Geral abaixo.</span>`,l.prepend(p)}return}if(c.type==="not_found"){r.innerHTML=`
          <article class="dossier-card">
            <div class="supervision-alert" role="status">
              <span class="alert-kicker">Não localizado</span>
              <span class="alert-body">Não dê negativa direta. O código <strong>${e(c.code)}</strong> não foi encontrado nas planilhas do CEMA nem nas tabelas da Planilha Geral — encaminhe à supervisão.</span>
            </div>
          </article>`,q.textContent=`Código ${c.code} não localizado. Encaminhar à supervisão.`;return}if(c.type==="partial_code"){r.innerHTML=`
          <article class="dossier-card">
            <div class="dossier-block">
              <div class="block-head">
                <h3>Códigos iniciados ou contendo "${e(c.digits)}"</h3>
                <span class="block-count">${c.suggestions.length}</span>
              </div>
              ${c.suggestions.map(l=>`
                <button type="button" class="result-link-btn" data-open-code="${e(l.code)}">
                  <div class="badge-row">
                    <span class="code-pill">${e(l.code)}</span>
                    ${l.em_cema?'<span class="tag-pill">CEMA</span>':""}
                    ${l.especiais?`<span class="tag-pill">${l.especiais} tabela(s)</span>`:""}
                  </div>
                  <span class="ledger-title">${e(l.nome)}</span>
                </button>`).join("")}
            </div>
          </article>`,f(r);return}if(c.type==="search")return Q(c)}catch{r.innerHTML=`
        <div class="standby-panel">
          <span class="section-tag">Falha de Conexão</span>
          <h2>Não foi possível consultar o servidor agora.</h2>
          <p>Recarregue a página para renovar a sessão segura.</p>
        </div>`}}function y(a,s=!0){C=a,document.querySelectorAll("[data-view]").forEach(c=>{let l=c.dataset.view===a;c.classList.toggle("is-active",l),c.setAttribute("aria-current",l?"page":"false")});let o=a==="unified"||a==="cema";_.hidden=!o,s&&(a==="tabelas"?$("tabela",v,"",1):a==="protocolos"?h(M,"",1):m.value.trim()?T(m.value):B())}document.querySelectorAll("[data-set-theme]").forEach(a=>a.addEventListener("click",()=>H(a.dataset.setTheme))),document.querySelectorAll("[data-set-font]").forEach(a=>a.addEventListener("click",()=>O(a.dataset.setFont))),document.querySelectorAll("[data-view]").forEach(a=>a.addEventListener("click",()=>y(a.dataset.view,!0))),m.addEventListener("input",()=>{clearTimeout(S),S=setTimeout(()=>T(m.value),160)}),j.addEventListener("click",()=>{m.value="",T(""),m.focus()}),document.addEventListener("keydown",a=>{(a.ctrlKey||a.metaKey)&&a.key.toLowerCase()==="k"?(a.preventDefault(),y("unified",!1),m.focus(),m.select()):a.key==="/"&&!["INPUT","TEXTAREA"].includes(document.activeElement?.tagName)?(a.preventDefault(),y("unified",!1),m.focus()):a.key==="Escape"&&document.activeElement===m&&m.value&&(m.value="",T(""))}),H(localStorage.getItem(x)||"light"),O(localStorage.getItem(I)||"100"),B(),L().catch(()=>{F.textContent="Erro ao iniciar sessão segura"})})();})();
