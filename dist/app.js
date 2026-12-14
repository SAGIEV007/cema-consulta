(()=>{(()=>{"use strict";let U="cema_theme",D="cema_font",Q="rede_active_lab",w="",L=null,g={labs:[],tabelas:[],informativos:[]},oe="lab",y=localStorage.getItem(Q)||"cema",E="all",S="fisio-multi",N="faq",v=null,f=[],ie=document.getElementById("lab-command-stage"),I=document.getElementById("lab-picker-btn"),le=document.getElementById("lab-picker-current"),ce=document.getElementById("lab-picker-sub"),A=document.getElementById("lab-dropdown"),C=document.getElementById("lab-search-input"),V=document.getElementById("lab-listbox"),z=document.getElementById("quick-labs"),X=document.getElementById("lab-sections-bar"),G=document.getElementById("lab-sections-list"),de=document.getElementById("busca-lab-nome"),p=document.getElementById("busca-principal"),K=document.getElementById("btn-limpar"),d=document.getElementById("stage"),q=document.getElementById("sr-status"),J=document.getElementById("meta-stats"),re=document.getElementById("recentes-wrap"),W=document.getElementById("recentes-list");function t(e){let a=document.createElement("div");return a.textContent=e==null?"":String(e),a.innerHTML}function Y(e){return String(e||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim()}function Z(e){document.documentElement.setAttribute("data-theme",e),localStorage.setItem(U,e),document.querySelectorAll("[data-set-theme]").forEach(a=>{a.setAttribute("aria-pressed",String(a.dataset.setTheme===e))})}function ee(e){document.documentElement.setAttribute("data-font",e),localStorage.setItem(D,e),document.querySelectorAll("[data-set-font]").forEach(a=>{a.setAttribute("aria-pressed",String(a.dataset.setFont===e))})}function te(){return g.labs.find(e=>e.slug===y)||g.labs[0]||{slug:"cema",nome:"Hospital CEMA",subtitulo:"Belém · São Bernardo · AMB 92",total_codigos:4722,secoes:[],informativos:[],unidades:[]}}async function _(){let e=await fetch("/api/session",{credentials:"same-origin"});if(!e.ok)throw new Error("Sessão recusada");let a=await e.json();w=a.token,L=a.meta,g=a.modules,g.labs.some(o=>o.slug===y)||(y="cema"),g.tabelas.length>0&&!g.tabelas.some(o=>o.slug===S)&&(S=g.tabelas[0].slug);let s=L;J.textContent=`${s.total_labs} LABORATÓRIOS · ${s.total_tabelas} TABELAS DE APOIO · ${s.total_faq} FAQ · ${s.total_informativos} INFORMATIVOS`,R(),M()}async function B(e,a){w||await _();let s=await fetch(e,{method:"POST",headers:{"Content-Type":"application/json","X-Session-Token":w},body:JSON.stringify(a)});if(s.status===403&&(await _(),s=await fetch(e,{method:"POST",headers:{"Content-Type":"application/json","X-Session-Token":w},body:JSON.stringify(a)})),!s.ok)throw new Error(`Erro ${s.status}`);return s.json()}function H(e=""){let a=Y(e),s=g.labs.filter(o=>!a||Y(`${o.nome} ${o.subtitulo}`).includes(a));V.innerHTML=s.length?s.map(o=>`
          <button
            type="button"
            class="dropdown-opt"
            role="option"
            aria-selected="${String(o.slug===y)}"
            data-select-lab="${t(o.slug)}"
          >
            <span class="dropdown-opt-main">
              <span class="dropdown-opt-name">${t(o.nome)}</span>
              <span class="dropdown-opt-sub">${t(o.subtitulo)}</span>
            </span>
            <span class="dropdown-opt-count">${o.total_codigos.toLocaleString("pt-BR")} TUSS</span>
          </button>`).join(""):'<div class="dropdown-opt"><span class="dropdown-opt-sub">Nenhum laboratório encontrado.</span></div>',V.querySelectorAll("[data-select-lab]").forEach(o=>{o.addEventListener("click",()=>{ae(o.dataset.selectLab),x()})})}function R(){let e=te();le.textContent=e.nome,ce.textContent=`${e.total_codigos.toLocaleString("pt-BR")} códigos · ${e.subtitulo}`,de.textContent=e.nome,p.placeholder=`Código TUSS ou exame em ${e.nome}...`;let a=g.labs.filter(s=>s.destaque);if(z.innerHTML=a.map(s=>`
      <button type="button" class="quick-lab-btn ${s.slug===e.slug?"is-active":""}" data-quick-lab="${t(s.slug)}">
        ${t(s.nome.replace("Hospital ","").replace(" (SP)","").replace(" (RJ)",""))}
      </button>`).join(""),z.querySelectorAll("[data-quick-lab]").forEach(s=>{s.addEventListener("click",()=>ae(s.dataset.quickLab))}),e.slug!=="cema"&&e.secoes&&e.secoes.length>1){X.hidden=!1;let s=[{key:"all",label:"Todos"},...e.secoes.map(o=>({key:o,label:o}))];G.innerHTML=s.map(o=>`
        <button type="button" class="sec-pill ${E===o.key?"is-active":""}" data-lab-sec="${t(o.key)}">
          ${t(o.label)}
        </button>`).join(""),G.querySelectorAll("[data-lab-sec]").forEach(o=>{o.addEventListener("click",()=>{E=o.dataset.labSec,R(),p.value.trim()?$(p.value):M()})})}else X.hidden=!0,E="all";H(C.value)}function ae(e){y=e,E="all",localStorage.setItem(Q,e),R(),p.value.trim()?$(p.value):M(),p.focus()}function pe(){A.hidden=!1,I.setAttribute("aria-expanded","true"),C.value="",H(""),C.focus()}function x(){A.hidden=!0,I.setAttribute("aria-expanded","false")}function se(e){let a=f.indexOf(e);a!==-1&&f.splice(a,1),f.unshift(e),f.length>5&&f.pop(),re.hidden=f.length===0,W.innerHTML=f.map(s=>`<button type="button" class="recent-chip" data-open-code="${t(s)}">${t(s)}</button>`).join(""),b(W)}function ne(e,a,s,o,n){let u="is-sup",m="Não localizado — enviar à supervisão",i="Não dê negativa direta. Encaminhe o pedido para análise da supervisão.";s.length>0?(u="is-ok",m="Consta no contrato da unidade",i="Confira se a descrição corresponde ao pedido médico e lance o código TUSS normalmente."):o&&(u="is-amb",m="Liberado mediante conferência AMB 92",i="Não consta na aba da unidade, mas possui equivalente no Livro AMB 92 abaixo. Batendo com o pedido médico, lance o código TUSS normalmente.",n&&(i+=" (Em SBC, confirmar com a chefia se cirurgias/internações seguem AMB 92.)"));let c=s.length?`<ul class="ledger-list">
          ${s.map(r=>`
            <li class="ledger-item">
              ${r.g?`<div class="ledger-meta">${t(r.g)}${r.m?` · Pacote: ${t(r.m)}`:""}</div>`:""}
              <div class="ledger-title">${t(r.n)}</div>
            </li>`).join("")}
        </ul>`:"";return`
      <section class="unit-column" aria-label="${t(a)}">
        <div class="unit-verdict ${u}">
          <span class="unit-label">${t(e)} · ${t(a)}</span>
          <span class="unit-headline">${t(m)}</span>
        </div>
        <p class="unit-guidance">${t(i)}</p>
        ${c}
      </section>`}function P(e){if(!e)return"";let a=e.especiais&&e.especiais.length?`<section class="dossier-block">
            <div class="block-head">
              <h3>Observações das Tabelas de Apoio</h3>
              <span class="block-count">${e.especiais.length}</span>
            </div>
            <ul class="ledger-list">
              ${e.especiais.map(n=>`
                <li class="ledger-item">
                  <div class="badge-row"><button type="button" class="code-pill" data-open-table="${t(n.slug)}">${t(n.titulo)}</button></div>
                  <div class="ledger-title">${t(n.desc)}</div>
                  ${n.extra?`<div class="ledger-extra">${t(n.extra)}</div>`:""}
                </li>`).join("")}
            </ul>
          </section>`:"",s=e.sinonimos&&e.sinonimos.length?`<section class="dossier-block">
            <div class="block-head"><h3>Sinônimos</h3></div>
            <ul class="ledger-list">
              ${e.sinonimos.map(n=>`<li class="ledger-item"><div class="ledger-title">${t(n.s)}</div><div class="ledger-extra">${t(n.e)}</div></li>`).join("")}
            </ul>
          </section>`:"",o=e.faqs&&e.faqs.length||e.informativos&&e.informativos.length?`<section class="dossier-block">
            <div class="block-head"><h3>Protocolos &amp; Dúvidas Relacionadas</h3></div>
            <ul class="ledger-list">
              ${(e.faqs||[]).map(n=>`<li class="ledger-item"><div class="ledger-meta">FAQ #${t(n.id)}</div><div class="ledger-title">${t(n.q)}</div><div class="ledger-extra">${t(n.a)}</div></li>`).join("")}
              ${(e.informativos||[]).map(n=>`
                <li class="ledger-item">
                  <button type="button" class="result-link-btn" data-open-inf="${t(n.slug)}">
                    <span class="tag-pill">${t(n.categoria)}</span>
                    <span class="ledger-title">${t(n.titulo)}</span>
                    <span class="ledger-extra">${t(n.resumo)}</span>
                  </button>
                </li>`).join("")}
            </ul>
          </section>`:"";return a+s+o}function ue(e){se(e.code);let a=e.cema,s=e.apoio,o=e.nome||s?.nome||"Código não identificado na base";if(!e.found){d.innerHTML=`
        <article class="dossier-card">
          <div class="verdict-strip is-sup">
            <span class="verdict-kicker">Hospital CEMA · Não localizado</span>
            <span class="verdict-headline">NÃO CONSTA NO CONTRATO DO CEMA</span>
            <span class="verdict-sub">Não dê negativa direta. O código ${t(e.code)} não consta em Belém, SBC nem no De-Para AMB 92 — encaminhe à supervisão.</span>
          </div>
          <div class="dossier-head">
            <div class="tuss-code-row">
              <span class="tuss-code-display">${t(e.code)}</span>
              <button type="button" class="copy-trigger" id="btn-copiar">Copiar TUSS</button>
            </div>
            <h2 class="tuss-official-title">${t(o)}</h2>
            ${s?.cockpit?.length?`<div class="cockpit-aliases"><strong>Cockpit &amp; MedCrew:</strong> ${t(s.cockpit.join(" | "))}</div>`:""}
          </div>
          ${P(s)}
        </article>`,F(e.code),b(d),q.textContent=`Código ${e.code} não consta no contrato do CEMA.`;return}let n=a.a||[],u=n.some(i=>i.l),m=a.v?`<div class="supervision-alert" role="alert"><span class="alert-kicker">Ressalva da Supervisão · CEMA</span><span class="alert-body">${t(a.v)}</span></div>`:"";d.innerHTML=`
      <article class="dossier-card">
        ${m}
        <div class="dossier-head">
          <span class="section-tag">Hospital CEMA · Código TUSS</span>
          <div class="tuss-code-row">
            <span class="tuss-code-display">${t(e.code)}</span>
            <button type="button" class="copy-trigger" id="btn-copiar">Copiar TUSS</button>
          </div>
          <h2 class="tuss-official-title">${t(o)}</h2>
          ${s?.cockpit?.length?`<div class="cockpit-aliases"><strong>Cockpit &amp; MedCrew:</strong> ${t(s.cockpit.join(" | "))}</div>`:""}
        </div>

        <div class="units-dossier">
          ${ne("I","Belém — Matriz",a.b||[],u,!1)}
          ${ne("II","São Bernardo do Campo",a.s||[],u,!0)}
        </div>

        <section class="dossier-block">
          <div class="block-head">
            <h3>III · Equivalência na Tabela AMB 92 (CEMA)</h3>
            <span class="block-count">${n.length} ${n.length===1?"opção":"opções"}</span>
          </div>
          ${n.length?`<p class="amb-rule-callout">
                  <strong>Regra de lançamento:</strong> confira se o exame do pedido médico corresponde a uma destas descrições da AMB 92.
                  Se corresponder, <strong>lance no sistema o código TUSS ${t(e.code)}</strong> — nunca lance o código AMB 92.
                </p>
                <ul class="ledger-list">
                  ${n.map(i=>`<li class="amb-row"><span class="code-pill">${t(i.c)}</span><span>${t(i.d)}</span></li>`).join("")}
                </ul>`:'<p class="unit-guidance">Sem correspondência na tabela De-Para AMB 92.</p>'}
        </section>
        ${P(s)}
      </article>`,F(e.code),b(d),q.textContent=`CEMA, código ${e.code}, ${o}.`}function me(e){se(e.code);let a=e.lab,s=e.apoio,o=s?.nome||e.matches[0]?.n||"Código não identificado na base ANS",n="";if(e.found){let c=[...new Set(e.matches.map(r=>r.s))].join(" · ");n=`
        <div class="verdict-strip is-ok">
          <span class="verdict-kicker">${t(a.nome)} · ${t(c)}</span>
          <span class="verdict-headline">CONSTA NO CONTRATO DE ${t(a.nome.toUpperCase())}</span>
          <span class="verdict-sub">Confira a descrição abaixo com o pedido médico e lance o código TUSS ${t(e.code)}.</span>
        </div>`}else if(e.other_sections&&e.other_sections.length){let c=[...new Set(e.other_sections.map(r=>r.s))].join(", ");n=`
        <div class="verdict-strip is-amb">
          <span class="verdict-kicker">${t(a.nome)} · Filtro: ${t(e.section)}</span>
          <span class="verdict-headline">NÃO CONSTA EM "${t(e.section.toUpperCase())}", MAS CONSTA EM OUTRA CATEGORIA DESTE LAB</span>
          <span class="verdict-sub">Localizado neste mesmo laboratório em: <strong>${t(c)}</strong>.</span>
        </div>`}else n=`
        <div class="verdict-strip is-sup">
          <span class="verdict-kicker">${t(a.nome)} · Ausente na planilha do prestador</span>
          <span class="verdict-headline">NÃO CONSTA NO CONTRATO DE ${t(a.nome.toUpperCase())}</span>
          <span class="verdict-sub">O código ${t(e.code)} não está listado no contrato deste laboratório. Confira as orientações ou encaminhe conforme fluxo do setor.</span>
        </div>`;let u=e.found?e.matches:e.other_sections||[],m=u.length?`<section class="dossier-block">
          <div class="block-head">
            <h3>Registros na Planilha de ${t(a.nome)}</h3>
            <span class="block-count">${u.length}</span>
          </div>
          <ul class="ledger-list">
            ${u.map(c=>`
              <li class="ledger-item">
                <div class="badge-row"><span class="tag-pill">${t(c.s)}</span></div>
                <div class="ledger-title">${t(c.n)}</div>
              </li>`).join("")}
          </ul>
        </section>`:"",i=a.informativos&&a.informativos.length?`<section class="dossier-block">
            <div class="block-head"><h3>Informativos Específicos deste Prestador</h3></div>
            <div>
              ${a.informativos.map(c=>`
                <button type="button" class="result-link-btn" data-open-inf="${t(c.slug)}">
                  <span class="tag-pill">${t(c.categoria)}</span>
                  <span class="ledger-title">${t(c.titulo)}</span>
                  <span class="ledger-extra">${t(c.resumo)}</span>
                </button>`).join("")}
            </div>
          </section>`:"";d.innerHTML=`
      <article class="dossier-card">
        ${n}
        <div class="dossier-head">
          <span class="section-tag">${t(a.nome)} · Código TUSS</span>
          <div class="tuss-code-row">
            <span class="tuss-code-display">${t(e.code)}</span>
            <button type="button" class="copy-trigger" id="btn-copiar">Copiar TUSS</button>
          </div>
          <h2 class="tuss-official-title">${t(o)}</h2>
          ${s?.cockpit?.length?`<div class="cockpit-aliases"><strong>Cockpit &amp; MedCrew:</strong> ${t(s.cockpit.join(" | "))}</div>`:""}
        </div>
        ${m}
        ${i}
        ${P(s)}
      </article>`,F(e.code),b(d),q.textContent=`${a.nome}: código ${e.code} ${e.found?"consta no contrato":"não consta no contrato"}.`}function ge(e){if(!e.matches.length){d.innerHTML=`
        <div class="standby-panel">
          <span class="section-tag">${t(e.lab_nome)}</span>
          <h2>Nenhum exame encontrado para "${t(e.q)}" neste laboratório</h2>
          <p>A busca está filtrando apenas os códigos liberados em <strong>${t(e.lab_nome)}</strong>.</p>
        </div>`;return}d.innerHTML=`
      <article class="dossier-card">
        <div class="dossier-block">
          <div class="block-head">
            <h3>Exames encontrados em ${t(e.lab_nome)}</h3>
            <span class="block-count">${e.matches.length} resultados</span>
          </div>
          <div>
            ${e.matches.map(a=>`
              <button type="button" class="result-link-btn" data-open-code="${t(a.code)}">
                <div class="badge-row">
                  <span class="code-pill">${t(a.code)}</span>
                  ${a.secao?`<span class="tag-pill">${t(a.secao)}</span>`:""}
                </div>
                <span class="ledger-title">${t(a.nome)}</span>
              </button>`).join("")}
          </div>
        </div>
      </article>`,b(d),q.textContent=`${e.matches.length} exames encontrados em ${e.lab_nome}.`}function F(e){let a=document.getElementById("btn-copiar");a&&a.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(e),a.textContent="Copiado",setTimeout(()=>a.textContent="Copiar TUSS",1500)}catch{a.textContent=e}})}function M(){let e=te(),a=e.slug==="cema",s=e.unidades&&e.unidades.length?`<div class="dossier-block" style="padding: 1rem 0 0; margin-top: 1rem;">
            <div class="block-head"><h3>Unidades &amp; Bairros (${e.unidades.length})</h3></div>
            <ul class="ledger-list">
              ${e.unidades.map(n=>`<li class="ledger-item"><div class="ledger-title">${t(n.b)}</div><div class="ledger-extra">${t(n.p)}</div></li>`).join("")}
            </ul>
          </div>`:"",o=a?[{c:"40202429",d:"Laringoscopia / alerta da supervisão"},{c:"40901521",d:"US Ocular / Urgência vs. Eletivo"},{c:"10101039",d:"Consulta em Pronto Socorro"},{c:"10101012",d:"Consulta em Consultório / AMB 92"}]:[{q:"hemograma",d:`Buscar "hemograma" em ${e.nome}`},{q:"vitamina",d:`Buscar "vitamina" em ${e.nome}`},{q:"ressonancia",d:`Buscar "ressonancia" em ${e.nome}`},{q:"ultrassom",d:`Buscar "ultrassom" em ${e.nome}`}];d.innerHTML=`
      <div class="standby-panel">
        <div class="standby-grid">
          <div class="standby-intro">
            <span class="section-tag">Laboratório Selecionado</span>
            <h2>${t(e.nome)}</h2>
            <p>
              Você está consultando estritamente os <strong>${e.total_codigos.toLocaleString("pt-BR")} códigos TUSS</strong>
              liberados no contrato de <strong>${t(e.nome)}</strong>.
            </p>
            ${a?"":'<button type="button" class="browse-lab-btn" id="btn-browse-lab">Ver lista completa deste laboratório</button>'}
            ${s}
          </div>
          <div class="standby-samples">
            <span class="section-tag">Consultas Rápidas em ${t(e.nome)}</span>
            <div class="sample-ledger">
              ${o.map(n=>n.c?`<button type="button" class="sample-row" data-open-code="${t(n.c)}"><span class="sample-code">${t(n.c)}</span><span class="sample-desc">${t(n.d)}</span><span class="sample-arrow">→</span></button>`:`<button type="button" class="sample-row" data-query="${t(n.q)}"><span class="sample-code">${t(n.q.toUpperCase())}</span><span class="sample-desc">${t(n.d)}</span><span class="sample-arrow">→</span></button>`).join("")}
            </div>
          </div>
        </div>
      </div>`,document.getElementById("btn-browse-lab")?.addEventListener("click",()=>O(e.slug,E,"",1)),b(d)}async function O(e,a="all",s="",o=1){let n=await B("/api/module",{kind:"lab_list",slug:e,section:a,filter:s,page:o});d.innerHTML=`
      <article class="module-panel">
        <div class="module-header">
          <div>
            <span class="section-tag">Catálogo do Prestador</span>
            <h2>${t(n.nome)}</h2>
          </div>
          <input type="text" id="lab-cat-filter" class="filter-input" value="${t(s)}" placeholder="Filtrar neste laboratório..." />
        </div>
        <ul class="ledger-list">
          ${n.itens.map(m=>`
            <li class="ledger-item">
              <div class="badge-row">
                <button type="button" class="code-pill" data-open-code="${t(m.c)}">${t(m.c)}</button>
                <span class="tag-pill">${t(m.s)}</span>
              </div>
              <div class="ledger-title">${t(m.n)}</div>
            </li>`).join("")}
        </ul>
        <div class="pagination-bar">
          <span>Total: ${n.total} · Página ${n.page} de ${n.pages}</span>
          <div class="a11y-group">
            <button type="button" class="page-btn" id="pg-prev" ${n.page<=1?"disabled":""}>Anterior</button>
            <button type="button" class="page-btn" id="pg-next" ${n.page>=n.pages?"disabled":""}>Próxima</button>
          </div>
        </div>
      </article>`;let u=document.getElementById("lab-cat-filter");u.addEventListener("input",()=>{clearTimeout(v),v=setTimeout(()=>O(e,a,u.value,1),220)}),document.getElementById("pg-prev")?.addEventListener("click",()=>O(e,a,u.value,n.page-1)),document.getElementById("pg-next")?.addEventListener("click",()=>O(e,a,u.value,n.page+1)),b(d)}async function k(e="tabela",a=S,s="",o=1){S=e==="tabela"?a:e;let n=await B("/api/module",{kind:e,slug:a,filter:s,page:o}),m=[{kind:"siglas",slug:"siglas",titulo:"Siglas Médicas",count:L?.total_siglas||""},{kind:"sinonimos",slug:"sinonimos",titulo:"Tabela de Sinônimos",count:L?.total_sinonimos||""},...g.tabelas.map(l=>({kind:"tabela",slug:l.slug,titulo:l.titulo,count:l.count}))].map(l=>`
      <button type="button" class="sidebar-btn ${l.slug===S?"is-active":""}" data-mod-kind="${t(l.kind)}" data-mod-slug="${t(l.slug)}">
        <span>${t(l.titulo)}</span>
        <span class="sidebar-count">${t(l.count)}</span>
      </button>`).join(""),i=e==="siglas"?"Siglas Médicas":e==="sinonimos"?"Tabela de Sinônimos":n.titulo,c=n.notas&&n.notas.length?`<div class="notes-box"><strong>Regras e alertas da aba:</strong><ul>${n.notas.map(l=>`<li>${t(l)}</li>`).join("")}</ul></div>`:"",r="";e==="siglas"?r=`<ul class="ledger-list">${n.itens.map(l=>`<li class="amb-row"><span class="code-pill">${t(l.s)}</span><span>${t(l.d)}</span></li>`).join("")}</ul>`:e==="sinonimos"?r=`<ul class="ledger-list">${n.itens.map(l=>`<li class="ledger-item"><div class="badge-row"><button type="button" class="code-pill" data-open-code="${t(l.c)}">${t(l.c)}</button><span class="ledger-extra">${t(l.e)}</span></div><div class="ledger-title">${t(l.s)}</div></li>`).join("")}</ul>`:r=`<ul class="ledger-list">${n.itens.map(l=>`<li class="ledger-item"><div class="badge-row"><button type="button" class="code-pill" data-open-code="${t(l.c)}">${t(l.c)}</button>${l.g?`<span class="tag-pill">${t(l.g)}</span>`:""}</div><div class="ledger-title">${t(l.n)}</div>${l.x?`<div class="ledger-extra">${t(l.x)}</div>`:""}</li>`).join("")}</ul>`,d.innerHTML=`
      <div class="module-layout">
        <aside class="module-sidebar" aria-label="Índice de tabelas de apoio">
          <div class="sidebar-head">22 Tabelas + Siglas &amp; Sinônimos</div>
          <div class="sidebar-list">${m}</div>
        </aside>
        <section class="module-panel" aria-label="${t(i)}">
          <div class="module-header">
            <h2>${t(i)}</h2>
            <input type="text" id="mod-filter" class="filter-input" value="${t(s)}" placeholder="Filtrar nesta tabela..." />
          </div>
          ${c}
          ${r||'<p class="unit-guidance">Nenhum item encontrado com esse filtro.</p>'}
          <div class="pagination-bar">
            <span>Total: ${n.total} · Página ${n.page} de ${n.pages}</span>
            <div class="a11y-group">
              <button type="button" class="page-btn" id="pg-prev" ${n.page<=1?"disabled":""}>Anterior</button>
              <button type="button" class="page-btn" id="pg-next" ${n.page>=n.pages?"disabled":""}>Próxima</button>
            </div>
          </div>
        </section>
      </div>`,d.querySelectorAll("[data-mod-slug]").forEach(l=>l.addEventListener("click",()=>k(l.dataset.modKind,l.dataset.modSlug,"",1)));let j=document.getElementById("mod-filter");j.addEventListener("input",()=>{clearTimeout(v),v=setTimeout(()=>k(e,a,j.value,1),220)}),document.getElementById("pg-prev")?.addEventListener("click",()=>k(e,a,j.value,n.page-1)),document.getElementById("pg-next")?.addEventListener("click",()=>k(e,a,j.value,n.page+1)),b(d)}async function T(e=N,a="",s=1){N=e;let o=g.informativos.map(i=>`
      <button type="button" class="sidebar-btn ${e===`inf:${i.slug}`?"is-active":""}" data-proto-mode="inf:${t(i.slug)}">
        <span>${t(i.titulo)}</span>
      </button>`).join(""),n=`
      <aside class="module-sidebar" aria-label="Índice de informativos e FAQ">
        <div class="sidebar-head">FAQ &amp; 23 Informativos</div>
        <div class="sidebar-list">
          <button type="button" class="sidebar-btn ${e==="faq"?"is-active":""}" data-proto-mode="faq">
            <span>Dúvidas Frequentes (FAQ)</span>
            <span class="sidebar-count">${L?.total_faq||60}</span>
          </button>
          ${o}
        </div>
      </aside>`,u="";if(e==="faq"){let i=await B("/api/module",{kind:"faq",filter:a,page:s});u=`
        <section class="module-panel" aria-label="Dúvidas Frequentes">
          <div class="module-header">
            <h2>Dúvidas Frequentes</h2>
            <input type="text" id="proto-filter" class="filter-input" value="${t(a)}" placeholder="Filtrar dúvida..." />
          </div>
          <ul class="ledger-list">
            ${i.itens.map(c=>`
              <li class="ledger-item">
                <div class="ledger-meta">FAQ #${t(c.id)} ${c.codes.map(r=>`· <button type="button" class="code-pill" data-open-code="${t(r)}">${t(r)}</button>`).join(" ")}</div>
                <div class="ledger-title">${t(c.q)}</div>
                <div class="ledger-extra">${t(c.a)}</div>
              </li>`).join("")}
          </ul>
          <div class="pagination-bar">
            <span>Total: ${i.total} · Página ${i.page} de ${i.pages}</span>
            <div class="a11y-group">
              <button type="button" class="page-btn" id="pg-prev" ${i.page<=1?"disabled":""}>Anterior</button>
              <button type="button" class="page-btn" id="pg-next" ${i.page>=i.pages?"disabled":""}>Próxima</button>
            </div>
          </div>
        </section>`}else{let i=e.replace(/^inf:/,""),c=await B("/api/module",{kind:"informativo",slug:i});u=`
        <article class="module-panel">
          <div class="module-header">
            <div>
              <span class="section-tag">${t(c.categoria)}</span>
              <h2>${t(c.titulo)}</h2>
            </div>
            <button type="button" class="back-btn" data-proto-mode="faq">Ver FAQ</button>
          </div>
          ${c.codes&&c.codes.length?`<div class="badge-row" style="margin-bottom: 1rem;">
                  <span class="a11y-label">Códigos citados:</span>
                  ${c.codes.map(r=>`<button type="button" class="code-pill" data-open-code="${t(r)}">${t(r)}</button>`).join("")}
                </div>`:""}
          <div class="article-body">${(c.paragrafos||[]).map(r=>`<p>${t(r)}</p>`).join("")}</div>
        </article>`}d.innerHTML=`<div class="module-layout">${n}${u}</div>`,d.querySelectorAll("[data-proto-mode]").forEach(i=>i.addEventListener("click",()=>T(i.dataset.protoMode,"",1)));let m=document.getElementById("proto-filter");m&&(m.addEventListener("input",()=>{clearTimeout(v),v=setTimeout(()=>T("faq",m.value,1),220)}),document.getElementById("pg-prev")?.addEventListener("click",()=>{let i=parseInt(d.querySelector(".pagination-bar span").textContent.match(/Página (\d+)/)?.[1]||"1",10);T("faq",m.value,i-1)}),document.getElementById("pg-next")?.addEventListener("click",()=>{let i=parseInt(d.querySelector(".pagination-bar span").textContent.match(/Página (\d+)/)?.[1]||"1",10);T("faq",m.value,i+1)})),b(d)}function b(e){e.querySelectorAll("[data-open-code]").forEach(a=>{a.addEventListener("click",()=>{let s=a.dataset.openCode;h("lab",!1),p.value=s,$(s),window.scrollTo({top:0,behavior:"smooth"})})}),e.querySelectorAll("[data-query]").forEach(a=>{a.addEventListener("click",()=>{let s=a.dataset.query;h("lab",!1),p.value=s,$(s)})}),e.querySelectorAll("[data-open-table]").forEach(a=>{a.addEventListener("click",()=>{h("tabelas",!1),k("tabela",a.dataset.openTable,"",1)})}),e.querySelectorAll("[data-open-inf]").forEach(a=>{a.addEventListener("click",()=>{h("protocolos",!1),T(`inf:${a.dataset.openInf}`,"",1)})})}async function $(e){let a=String(e||"").trim();if(K.hidden=!a,!a){M();return}try{let s=await B("/api/query",{scope:"lab",lab:y,section:E,q:a});if(s.type==="cema_result")return ue(s);if(s.type==="lab_result")return me(s);if(s.type==="lab_search")return ge(s);s.type==="lab_partial"&&(d.innerHTML=`
          <article class="dossier-card">
            <div class="dossier-block">
              <div class="block-head">
                <h3>Códigos em ${t(s.lab_nome||"Hospital CEMA")} contendo "${t(s.digits)}"</h3>
                <span class="block-count">${s.suggestions.length}</span>
              </div>
              ${s.suggestions.length?s.suggestions.map(o=>`
                      <button type="button" class="result-link-btn" data-open-code="${t(o.code)}">
                        <div class="badge-row">
                          <span class="code-pill">${t(o.code)}</span>
                          ${o.secao?`<span class="tag-pill">${t(o.secao)}</span>`:""}
                        </div>
                        <span class="ledger-title">${t(o.nome)}</span>
                      </button>`).join(""):`<p class="unit-guidance">Nenhum código com "${t(s.digits)}" consta neste laboratório.</p>`}
            </div>
          </article>`,b(d))}catch{d.innerHTML=`
        <div class="standby-panel">
          <span class="section-tag">Falha de Conexão</span>
          <h2>Não foi possível consultar o servidor agora.</h2>
          <p>Recarregue a página para renovar a sessão segura.</p>
        </div>`}}function h(e,a=!0){if(oe=e,document.querySelectorAll("[data-view]").forEach(s=>{let o=s.dataset.view===e;s.classList.toggle("is-active",o),s.setAttribute("aria-current",o?"page":"false")}),ie.hidden=e!=="lab",!!a){if(e==="tabelas")return k("tabela",S,"",1);if(e==="protocolos")return T(N,"",1);if(p.value.trim())return $(p.value);M()}}I.addEventListener("click",()=>{A.hidden?pe():x()}),C.addEventListener("input",()=>H(C.value)),document.addEventListener("click",e=>{!A.hidden&&!e.target.closest(".picker-anchor")&&x()}),document.querySelectorAll("[data-set-theme]").forEach(e=>e.addEventListener("click",()=>Z(e.dataset.setTheme))),document.querySelectorAll("[data-set-font]").forEach(e=>e.addEventListener("click",()=>ee(e.dataset.setFont))),document.querySelectorAll("[data-view]").forEach(e=>e.addEventListener("click",()=>h(e.dataset.view,!0))),p.addEventListener("input",()=>{clearTimeout(v),v=setTimeout(()=>$(p.value),160)}),K.addEventListener("click",()=>{p.value="",$(""),p.focus()}),document.addEventListener("keydown",e=>{(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"?(e.preventDefault(),h("lab",!1),p.focus(),p.select()):e.key==="/"&&!["INPUT","TEXTAREA"].includes(document.activeElement?.tagName)?(e.preventDefault(),h("lab",!1),p.focus()):e.key==="Escape"&&(A.hidden?document.activeElement===p&&p.value&&(p.value="",$("")):(x(),I.focus()))}),Z(localStorage.getItem(U)||"light"),ee(localStorage.getItem(D)||"100"),_().catch(()=>{J.textContent="Erro ao conectar à base segura"})})();})();
