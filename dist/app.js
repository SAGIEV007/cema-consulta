(()=>{(()=>{"use strict";let F="cema_theme",P="cema_font",U="rede_active_lab",M="",A=null,b={labs:[],tabelas:[],informativos:[]},D="lab",f=localStorage.getItem(U)||"cema",E="all",w="regras",S="",x="faq",v=null,y=[],se=document.getElementById("lab-command-stage"),O=document.getElementById("lab-filter-input"),Q=document.getElementById("lab-chips-grid"),ne=document.getElementById("lab-active-name"),ie=document.getElementById("lab-active-sub"),V=document.getElementById("lab-sections-bar"),z=document.getElementById("lab-sections-list"),oe=document.getElementById("busca-lab-nome"),m=document.getElementById("busca-principal"),G=document.getElementById("btn-limpar"),l=document.getElementById("stage"),I=document.getElementById("sr-status"),X=document.getElementById("meta-stats"),le=document.getElementById("recentes-wrap"),K=document.getElementById("recentes-list");function a(e){let t=document.createElement("div");return t.textContent=e==null?"":String(e),t.innerHTML}function J(e){return String(e||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim()}function W(e){document.documentElement.setAttribute("data-theme",e),localStorage.setItem(F,e),document.querySelectorAll("[data-set-theme]").forEach(t=>{t.setAttribute("aria-pressed",String(t.dataset.setTheme===e))})}function Y(e){document.documentElement.setAttribute("data-font",e),localStorage.setItem(P,e),document.querySelectorAll("[data-set-font]").forEach(t=>{t.setAttribute("aria-pressed",String(t.dataset.setFont===e))})}function Z(){return b.labs.find(e=>e.slug===f)||b.labs[0]||{slug:"cema",nome:"Hospital CEMA",subtitulo:"Belém · São Bernardo · AMB 92",total_codigos:4722,secoes:[],informativos:[],unidades:[]}}async function H(){let e=await fetch("/api/session",{credentials:"same-origin"});if(!e.ok)throw new Error("Sessão recusada");let t=await e.json();M=t.token,A=t.meta,b=t.modules,b.labs.some(i=>i.slug===f)||(f="cema"),!S&&b.tabelas.length>0&&(S=b.tabelas[0].slug);let s=A;X.textContent=`${s.total_labs} LABORATÓRIOS · REABILITAÇÃO · ${s.total_tabelas} TABELAS · ${s.total_faq} FAQ · ${s.total_informativos} INFORMATIVOS`,N(),D==="lab"&&!m.value.trim()&&k()}async function T(e,t){M||await H();let s=await fetch(e,{method:"POST",headers:{"Content-Type":"application/json","X-Session-Token":M},body:JSON.stringify(t)});if(s.status===403&&(await H(),s=await fetch(e,{method:"POST",headers:{"Content-Type":"application/json","X-Session-Token":M},body:JSON.stringify(t)})),!s.ok)throw new Error(`HTTP ${s.status}`);return s.json()}function ee(e=""){let t=J(e),s=b.labs.filter(i=>!t||J(`${i.nome} ${i.subtitulo}`).includes(t));Q.innerHTML=s.length?s.map(i=>`
          <button
            type="button"
            class="lab-chip ${i.slug===f?"is-active":""}"
            role="radio"
            aria-checked="${String(i.slug===f)}"
            data-select-lab="${a(i.slug)}"
          >
            ${a(i.nome.replace("Hospital ",""))}
          </button>`).join(""):`<span class="picker-sub">Nenhum laboratório encontrado para "${a(e)}".</span>`,Q.querySelectorAll("[data-select-lab]").forEach(i=>{i.addEventListener("click",()=>ce(i.dataset.selectLab))})}function N(){let e=Z();if(ee(O.value),ne.textContent=e.nome,ie.textContent=`${e.total_codigos.toLocaleString("pt-BR")} códigos · ${e.subtitulo}`,oe.textContent=e.nome,m.placeholder=`Código TUSS ou exame em ${e.nome}...`,e.slug!=="cema"&&e.secoes&&e.secoes.length>1){V.hidden=!1;let t=[{key:"all",label:"Todos"},...e.secoes.map(s=>({key:s,label:s}))];z.innerHTML=t.map(s=>`
        <button type="button" class="sec-pill ${E===s.key?"is-active":""}" data-lab-sec="${a(s.key)}">
          ${a(s.label)}
        </button>`).join(""),z.querySelectorAll("[data-lab-sec]").forEach(s=>{s.addEventListener("click",()=>{E=s.dataset.labSec,N(),m.value.trim()?$(m.value):k()})})}else V.hidden=!0,E="all"}function ce(e){f=e,E="all",localStorage.setItem(U,e),N(),m.value.trim()?$(m.value):k(),m.focus()}function ae(e){let t=y.indexOf(e);t!==-1&&y.splice(t,1),y.unshift(e),y.length>5&&y.pop(),le.hidden=y.length===0,K.innerHTML=y.map(s=>`<button type="button" class="recent-chip" data-open-code="${a(s)}">${a(s)}</button>`).join(""),g(K)}function te(e,t,s,i,n){let o="is-sup",p="Não localizado — enviar à supervisão",c="Não dê negativa direta. Encaminhe o pedido para análise da supervisão.";s.length>0?(o="is-ok",p="Consta no contrato da unidade",c="Confira se a descrição corresponde ao pedido médico e lance o código TUSS normalmente."):i&&(o="is-amb",p="Liberado mediante conferência AMB 92",c="Não consta na aba da unidade, mas possui equivalente no Livro AMB 92 abaixo. Batendo com o pedido médico, lance o código TUSS normalmente.",n&&(c+=" (Em SBC, confirmar com a chefia se cirurgias/internações seguem AMB 92.)"));let r=s.length?`<ul class="ledger-list">
          ${s.map(u=>`
            <li class="ledger-item">
              ${u.g?`<div class="ledger-meta">${a(u.g)}${u.m?` · Pacote: ${a(u.m)}`:""}</div>`:""}
              <div class="ledger-title">${a(u.n)}</div>
            </li>`).join("")}
        </ul>`:"";return`
      <section class="unit-column" aria-label="${a(t)}">
        <div class="unit-verdict ${o}">
          <span class="unit-label">${a(e)} · ${a(t)}</span>
          <span class="unit-headline">${a(p)}</span>
        </div>
        <p class="unit-guidance">${a(c)}</p>
        ${r}
      </section>`}function j(e){if(!e)return"";let t=e.especiais&&e.especiais.length?`<section class="dossier-block">
            <div class="block-head">
              <h3>Observações das Tabelas de Apoio</h3>
              <span class="block-count">${e.especiais.length}</span>
            </div>
            <ul class="ledger-list">
              ${e.especiais.map(n=>`
                <li class="ledger-item">
                  <div class="badge-row">
                    ${n.slug==="fisio-multi"||n.slug==="reabilitacao"?`<button type="button" class="code-pill" data-open-reab="1">${a(n.titulo)}</button>`:`<button type="button" class="code-pill" data-open-table="${a(n.slug)}">${a(n.titulo)}</button>`}
                  </div>
                  <div class="ledger-title">${a(n.desc)}</div>
                  ${n.extra?`<div class="ledger-extra">${a(n.extra)}</div>`:""}
                </li>`).join("")}
            </ul>
          </section>`:"",s=e.sinonimos&&e.sinonimos.length?`<section class="dossier-block">
            <div class="block-head"><h3>Sinônimos</h3></div>
            <ul class="ledger-list">
              ${e.sinonimos.map(n=>`<li class="ledger-item"><div class="ledger-title">${a(n.s)}</div><div class="ledger-extra">${a(n.e)}</div></li>`).join("")}
            </ul>
          </section>`:"",i=e.faqs&&e.faqs.length||e.informativos&&e.informativos.length?`<section class="dossier-block">
            <div class="block-head"><h3>Protocolos &amp; Dúvidas Relacionadas</h3></div>
            <ul class="ledger-list">
              ${(e.faqs||[]).map(n=>`<li class="ledger-item"><div class="ledger-meta">FAQ #${a(n.id)}</div><div class="ledger-title">${a(n.q)}</div><div class="ledger-extra">${a(n.a)}</div></li>`).join("")}
              ${(e.informativos||[]).map(n=>`
                <li class="ledger-item">
                  <button type="button" class="result-link-btn" data-open-inf="${a(n.slug)}">
                    <span class="tag-pill">${a(n.categoria)}</span>
                    <span class="ledger-title">${a(n.titulo)}</span>
                    <span class="ledger-extra">${a(n.resumo)}</span>
                  </button>
                </li>`).join("")}
            </ul>
          </section>`:"";return t+s+i}function de(e){ae(e.code);let t=e.cema,s=e.apoio,i=e.nome||s?.nome||"Código não identificado na base";if(!e.found){l.innerHTML=`
        <article class="dossier-card">
          <div class="verdict-strip is-sup">
            <span class="verdict-kicker">Hospital CEMA · Não localizado</span>
            <span class="verdict-headline">NÃO CONSTA NO CONTRATO DO CEMA</span>
            <span class="verdict-sub">Não dê negativa direta. O código ${a(e.code)} não consta em Belém, SBC nem no De-Para AMB 92 — encaminhe à supervisão.</span>
          </div>
          <div class="dossier-head">
            <div class="tuss-code-row">
              <span class="tuss-code-display">${a(e.code)}</span>
              <button type="button" class="copy-trigger" id="btn-copiar">Copiar TUSS</button>
            </div>
            <h2 class="tuss-official-title">${a(i)}</h2>
            ${s?.cockpit?.length?`<div class="cockpit-aliases"><strong>Cockpit &amp; MedCrew:</strong> ${a(s.cockpit.join(" | "))}</div>`:""}
          </div>
          ${j(s)}
        </article>`,R(e.code),g(l),I.textContent=`Código ${e.code} não consta no contrato do CEMA.`;return}let n=t.a||[],o=n.some(c=>c.l),p=t.v?`<div class="supervision-alert" role="alert"><span class="alert-kicker">Ressalva da Supervisão · CEMA</span><span class="alert-body">${a(t.v)}</span></div>`:"";l.innerHTML=`
      <article class="dossier-card">
        ${p}
        <div class="dossier-head">
          <span class="section-tag">Hospital CEMA · Código TUSS</span>
          <div class="tuss-code-row">
            <span class="tuss-code-display">${a(e.code)}</span>
            <button type="button" class="copy-trigger" id="btn-copiar">Copiar TUSS</button>
          </div>
          <h2 class="tuss-official-title">${a(i)}</h2>
          ${s?.cockpit?.length?`<div class="cockpit-aliases"><strong>Cockpit &amp; MedCrew:</strong> ${a(s.cockpit.join(" | "))}</div>`:""}
        </div>

        <div class="units-dossier">
          ${te("I","Belém — Matriz",t.b||[],o,!1)}
          ${te("II","São Bernardo do Campo",t.s||[],o,!0)}
        </div>

        <section class="dossier-block">
          <div class="block-head">
            <h3>III · Equivalência na Tabela AMB 92 (CEMA)</h3>
            <span class="block-count">${n.length} ${n.length===1?"opção":"opções"}</span>
          </div>
          ${n.length?`<p class="amb-rule-callout">
                  <strong>Regra de lançamento:</strong> confira se o exame do pedido médico corresponde a uma destas descrições da AMB 92.
                  Se corresponder, <strong>lance no sistema o código TUSS ${a(e.code)}</strong> — nunca lance o código AMB 92.
                </p>
                <ul class="ledger-list">
                  ${n.map(c=>`<li class="amb-row"><span class="code-pill">${a(c.c)}</span><span>${a(c.d)}</span></li>`).join("")}
                </ul>`:'<p class="unit-guidance">Sem correspondência na tabela De-Para AMB 92.</p>'}
        </section>
        ${j(s)}
      </article>`,R(e.code),g(l),I.textContent=`CEMA, código ${e.code}, ${i}.`}function re(e){ae(e.code);let t=e.lab,s=e.apoio,i=s?.nome||e.matches[0]?.n||"Código não identificado na base ANS",n="";if(e.found){let r=[...new Set(e.matches.map(u=>u.s))].join(" · ");n=`
        <div class="verdict-strip is-ok">
          <span class="verdict-kicker">${a(t.nome)} · ${a(r)}</span>
          <span class="verdict-headline">CONSTA NO CONTRATO DE ${a(t.nome.toUpperCase())}</span>
          <span class="verdict-sub">Confira a descrição abaixo com o pedido médico e lance o código TUSS ${a(e.code)}.</span>
        </div>`}else if(e.other_sections&&e.other_sections.length){let r=[...new Set(e.other_sections.map(u=>u.s))].join(", ");n=`
        <div class="verdict-strip is-amb">
          <span class="verdict-kicker">${a(t.nome)} · Filtro: ${a(e.section)}</span>
          <span class="verdict-headline">NÃO CONSTA EM "${a(e.section.toUpperCase())}", MAS CONSTA EM OUTRA CATEGORIA DESTE LAB</span>
          <span class="verdict-sub">Localizado neste mesmo laboratório em: <strong>${a(r)}</strong>.</span>
        </div>`}else n=`
        <div class="verdict-strip is-sup">
          <span class="verdict-kicker">${a(t.nome)} · Ausente na planilha do prestador</span>
          <span class="verdict-headline">NÃO CONSTA NO CONTRATO DE ${a(t.nome.toUpperCase())}</span>
          <span class="verdict-sub">O código ${a(e.code)} não está listado no contrato deste laboratório. Confira as orientações ou encaminhe conforme fluxo do setor.</span>
        </div>`;let o=e.found?e.matches:e.other_sections||[],p=o.length?`<section class="dossier-block">
          <div class="block-head">
            <h3>Registros na Planilha de ${a(t.nome)}</h3>
            <span class="block-count">${o.length}</span>
          </div>
          <ul class="ledger-list">
            ${o.map(r=>`
              <li class="ledger-item">
                <div class="badge-row"><span class="tag-pill">${a(r.s)}</span></div>
                <div class="ledger-title">${a(r.n)}</div>
              </li>`).join("")}
          </ul>
        </section>`:"",c=t.informativos&&t.informativos.length?`<section class="dossier-block">
            <div class="block-head"><h3>Informativos Específicos deste Prestador</h3></div>
            <div>
              ${t.informativos.map(r=>`
                <button type="button" class="result-link-btn" data-open-inf="${a(r.slug)}">
                  <span class="tag-pill">${a(r.categoria)}</span>
                  <span class="ledger-title">${a(r.titulo)}</span>
                  <span class="ledger-extra">${a(r.resumo)}</span>
                </button>`).join("")}
            </div>
          </section>`:"";l.innerHTML=`
      <article class="dossier-card">
        ${n}
        <div class="dossier-head">
          <span class="section-tag">${a(t.nome)} · Código TUSS</span>
          <div class="tuss-code-row">
            <span class="tuss-code-display">${a(e.code)}</span>
            <button type="button" class="copy-trigger" id="btn-copiar">Copiar TUSS</button>
          </div>
          <h2 class="tuss-official-title">${a(i)}</h2>
          ${s?.cockpit?.length?`<div class="cockpit-aliases"><strong>Cockpit &amp; MedCrew:</strong> ${a(s.cockpit.join(" | "))}</div>`:""}
        </div>
        ${p}
        ${c}
        ${j(s)}
      </article>`,R(e.code),g(l),I.textContent=`${t.nome}: código ${e.code} ${e.found?"consta no contrato":"não consta no contrato"}.`}function pe(e){if(!e.matches.length){l.innerHTML=`
        <div class="standby-panel">
          <span class="section-tag">${a(e.lab_nome)}</span>
          <h2>Nenhum exame encontrado para "${a(e.q)}" neste laboratório</h2>
          <p>A busca está filtrando apenas os códigos liberados em <strong>${a(e.lab_nome)}</strong>.</p>
        </div>`;return}l.innerHTML=`
      <article class="dossier-card">
        <div class="dossier-block">
          <div class="block-head">
            <h3>Exames encontrados em ${a(e.lab_nome)}</h3>
            <span class="block-count">${e.matches.length} resultados</span>
          </div>
          <div>
            ${e.matches.map(t=>`
              <button type="button" class="result-link-btn" data-open-code="${a(t.code)}">
                <div class="badge-row">
                  <span class="code-pill">${a(t.code)}</span>
                  ${t.secao?`<span class="tag-pill">${a(t.secao)}</span>`:""}
                </div>
                <span class="ledger-title">${a(t.nome)}</span>
              </button>`).join("")}
          </div>
        </div>
      </article>`,g(l),I.textContent=`${e.matches.length} exames encontrados em ${e.lab_nome}.`}function R(e){let t=document.getElementById("btn-copiar");t&&t.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(e),t.textContent="Copiado",setTimeout(()=>t.textContent="Copiar TUSS",1500)}catch{t.textContent=e}})}function k(){let e=Z(),t=e.slug==="cema",s=e.unidades&&e.unidades.length?`<div class="dossier-block" style="padding: 1rem 0 0; margin-top: 1rem;">
            <div class="block-head"><h3>Unidades &amp; Bairros (${e.unidades.length})</h3></div>
            <ul class="ledger-list">
              ${e.unidades.map(n=>`<li class="ledger-item"><div class="ledger-title">${a(n.b)}</div><div class="ledger-extra">${a(n.p)}</div></li>`).join("")}
            </ul>
          </div>`:"",i=t?[{c:"40202429",d:"Laringoscopia / alerta da supervisão"},{c:"40901521",d:"US Ocular / Urgência vs. Eletivo"},{c:"10101039",d:"Consulta em Pronto Socorro"},{c:"10101012",d:"Consulta em Consultório / AMB 92"}]:[{q:"hemograma",d:`Buscar "hemograma" em ${e.nome}`},{q:"vitamina",d:`Buscar "vitamina" em ${e.nome}`},{q:"ressonancia",d:`Buscar "ressonancia" em ${e.nome}`},{q:"ultrassom",d:`Buscar "ultrassom" em ${e.nome}`}];l.innerHTML=`
      <div class="standby-panel">
        <div class="standby-grid">
          <div class="standby-intro">
            <span class="section-tag">Laboratório Selecionado</span>
            <h2>${a(e.nome)}</h2>
            <p>
              Você está consultando estritamente os <strong>${e.total_codigos.toLocaleString("pt-BR")} códigos TUSS</strong>
              liberados no contrato de <strong>${a(e.nome)}</strong>.
            </p>
            ${t?"":'<button type="button" class="browse-lab-btn" id="btn-browse-lab">Ver lista completa deste laboratório</button>'}
            ${s}
          </div>
          <div class="standby-samples">
            <span class="section-tag">Consultas Rápidas em ${a(e.nome)}</span>
            <div class="sample-ledger">
              ${i.map(n=>n.c?`<button type="button" class="sample-row" data-open-code="${a(n.c)}"><span class="sample-code">${a(n.c)}</span><span class="sample-desc">${a(n.d)}</span><span class="sample-arrow">→</span></button>`:`<button type="button" class="sample-row" data-query="${a(n.q)}"><span class="sample-code">${a(n.q.toUpperCase())}</span><span class="sample-desc">${a(n.d)}</span><span class="sample-arrow">→</span></button>`).join("")}
            </div>
          </div>
        </div>
      </div>`,document.getElementById("btn-browse-lab")?.addEventListener("click",()=>B(e.slug,E,"",1)),g(l)}async function B(e,t="all",s="",i=1){l.innerHTML='<div class="standby-panel"><p>Carregando catálogo...</p></div>';try{let n=await T("/api/module",{kind:"lab_list",slug:e,section:t,filter:s,page:i});l.innerHTML=`
        <article class="module-panel">
          <div class="module-header">
            <div>
              <span class="section-tag">Catálogo do Prestador</span>
              <h2>${a(n.nome)}</h2>
            </div>
            <input type="text" id="lab-cat-filter" class="filter-input" value="${a(s)}" placeholder="Filtrar neste laboratório..." />
          </div>
          <ul class="ledger-list">
            ${n.itens.map(p=>`
              <li class="ledger-item">
                <div class="badge-row">
                  <button type="button" class="code-pill" data-open-code="${a(p.c)}">${a(p.c)}</button>
                  <span class="tag-pill">${a(p.s)}</span>
                </div>
                <div class="ledger-title">${a(p.n)}</div>
              </li>`).join("")}
          </ul>
          <div class="pagination-bar">
            <span>Total: ${n.total} · Página ${n.page} de ${n.pages}</span>
            <div class="a11y-group">
              <button type="button" class="page-btn" id="pg-prev" ${n.page<=1?"disabled":""}>Anterior</button>
              <button type="button" class="page-btn" id="pg-next" ${n.page>=n.pages?"disabled":""}>Próxima</button>
            </div>
          </div>
        </article>`;let o=document.getElementById("lab-cat-filter");o.addEventListener("input",()=>{clearTimeout(v),v=setTimeout(()=>B(e,t,o.value,1),220)}),document.getElementById("pg-prev")?.addEventListener("click",()=>B(e,t,o.value,n.page-1)),document.getElementById("pg-next")?.addEventListener("click",()=>B(e,t,o.value,n.page+1)),g(l)}catch(n){l.innerHTML=`<div class="standby-panel"><h2>Erro ao carregar catálogo</h2><p>${a(n.message)}</p></div>`}}async function _(e=w,t=""){w=e,l.innerHTML='<div class="standby-panel"><p>Carregando Reabilitação &amp; Equipe Multi...</p></div>';try{let s=await T("/api/module",{kind:"reabilitacao",filter:t}),i="";e==="regras"?i=s.regras.length?`<div class="reab-cards-grid">
              ${s.regras.map(o=>`
                <article class="reab-card">
                  <div class="reab-card-head">
                    <span class="reab-spec">${a(o.g||"Especialidade")}</span>
                    <div class="reab-meta-right">
                      ${o.validade?`<span class="reab-validity">Validade: ${a(o.validade)}</span>`:""}
                      <button type="button" class="code-pill" data-copy-inline="${a(o.c)}">TUSS ${a(o.c)} · Copiar</button>
                    </div>
                  </div>
                  <h3 class="reab-proc-title">${a(o.n)}</h3>
                  <div class="reab-cols">
                    ${o.sessoes?`<div class="reab-box is-sessions"><span class="reab-box-title">Quantidade de Sessões</span>${a(o.sessoes)}</div>`:""}
                    ${o.atencao?`<div class="reab-box is-attention"><span class="reab-box-title">Atenção Obrigatória</span>${a(o.atencao)}</div>`:""}
                  </div>
                </article>`).join("")}
            </div>`:`<div class="standby-panel"><p>Nenhuma especialidade encontrada com "${a(t)}".</p></div>`:e==="demais"?i=`
          <article class="module-panel">
            <div class="module-header">
              <h2>Demais Códigos de Reabilitação (${s.demais.length})</h2>
            </div>
            <ul class="ledger-list">
              ${s.demais.map(o=>`
                <li class="ledger-item">
                  <div class="badge-row"><button type="button" class="code-pill" data-copy-inline="${a(o.c)}">${a(o.c)} · Copiar</button></div>
                  <div class="ledger-title">${a(o.n)}</div>
                </li>`).join("")}
            </ul>
          </article>`:s.informativo&&(i=`
          <article class="module-panel">
            <div class="module-header">
              <div>
                <span class="section-tag">Orientação Oficial</span>
                <h2>${a(s.informativo.titulo)}</h2>
              </div>
            </div>
            <div class="article-body">
              ${(s.informativo.paragrafos||[]).map(o=>`<p>${a(o)}</p>`).join("")}
            </div>
          </article>`),l.innerHTML=`
        <div class="reab-shell">
          <div class="reab-topbar">
            <div class="module-header" style="border-bottom: 0; padding-bottom: 0; margin-bottom: 0;">
              <div>
                <span class="section-tag">Fisio · Acupuntura · T.O. · Nutrição · Psico · Fono</span>
                <h2>Reabilitação &amp; Equipe Multidisciplinar</h2>
              </div>
              <input type="text" id="reab-filter" class="filter-input" value="${a(t)}" placeholder="Filtrar especialidade ou código TUSS..." />
            </div>
            <div class="reab-subtabs" role="group" aria-label="Visões de Reabilitação">
              <button type="button" class="sec-pill ${e==="regras"?"is-active":""}" data-reab-sub="regras">Regras de Sessões &amp; Validade (${s.regras.length})</button>
              <button type="button" class="sec-pill ${e==="demais"?"is-active":""}" data-reab-sub="demais">Demais Códigos (${s.demais.length})</button>
              <button type="button" class="sec-pill ${e==="informativo"?"is-active":""}" data-reab-sub="informativo">Informativo Oficial</button>
            </div>
          </div>
          ${i}
        </div>`,l.querySelectorAll("[data-reab-sub]").forEach(o=>o.addEventListener("click",()=>_(o.dataset.reabSub,t)));let n=document.getElementById("reab-filter");n.addEventListener("input",()=>{clearTimeout(v),v=setTimeout(()=>_(e==="informativo"?"regras":e,n.value),200)}),l.querySelectorAll("[data-copy-inline]").forEach(o=>o.addEventListener("click",async()=>{let p=o.dataset.copyInline;try{await navigator.clipboard.writeText(p),o.textContent=`${p} · Copiado!`,setTimeout(()=>o.textContent=`TUSS ${p} · Copiar`,1400)}catch{}}))}catch(s){l.innerHTML=`<div class="standby-panel"><h2>Erro ao carregar Reabilitação</h2><p>${a(s.message)}</p></div>`}}async function L(e="tabela",t=S,s="",i=1){!t&&e==="tabela"&&(t=b.tabelas[0]?.slug||"ressonancia"),S=e==="tabela"?t:e,l.innerHTML='<div class="standby-panel"><p>Carregando tabela de apoio...</p></div>';try{let n=await T("/api/module",{kind:e,slug:t,filter:s,page:i}),p=[{kind:"siglas",slug:"siglas",titulo:"Siglas Médicas",count:A?.total_siglas||""},{kind:"sinonimos",slug:"sinonimos",titulo:"Tabela de Sinônimos",count:A?.total_sinonimos||""},...b.tabelas.map(d=>({kind:"tabela",slug:d.slug,titulo:d.titulo,count:d.count}))].map(d=>`
        <button type="button" class="sidebar-btn ${d.slug===S?"is-active":""}" data-mod-kind="${a(d.kind)}" data-mod-slug="${a(d.slug)}">
          <span>${a(d.titulo)}</span>
          <span class="sidebar-count">${a(d.count)}</span>
        </button>`).join(""),c=e==="siglas"?"Siglas Médicas":e==="sinonimos"?"Tabela de Sinônimos":n.titulo,r=n.notas&&n.notas.length?`<div class="notes-box"><strong>Regras e alertas da aba:</strong><ul>${n.notas.map(d=>`<li>${a(d)}</li>`).join("")}</ul></div>`:"",u="";e==="siglas"?u=`<ul class="ledger-list">${n.itens.map(d=>`<li class="amb-row"><span class="code-pill">${a(d.s)}</span><span>${a(d.d)}</span></li>`).join("")}</ul>`:e==="sinonimos"?u=`<ul class="ledger-list">${n.itens.map(d=>`<li class="ledger-item"><div class="badge-row"><button type="button" class="code-pill" data-open-code="${a(d.c)}">${a(d.c)}</button><span class="ledger-extra">${a(d.e)}</span></div><div class="ledger-title">${a(d.s)}</div></li>`).join("")}</ul>`:u=`<ul class="ledger-list">${n.itens.map(d=>`<li class="ledger-item"><div class="badge-row"><button type="button" class="code-pill" data-open-code="${a(d.c)}">${a(d.c)}</button>${d.g?`<span class="tag-pill">${a(d.g)}</span>`:""}</div><div class="ledger-title">${a(d.n)}</div>${d.x?`<div class="ledger-extra">${a(d.x)}</div>`:""}</li>`).join("")}</ul>`,l.innerHTML=`
        <div class="module-layout">
          <aside class="module-sidebar" aria-label="Índice de tabelas de apoio">
            <div class="sidebar-head">${b.tabelas.length} Tabelas + Siglas &amp; Sinônimos</div>
            <div class="sidebar-list">${p}</div>
          </aside>
          <section class="module-panel" aria-label="${a(c)}">
            <div class="module-header">
              <h2>${a(c)}</h2>
              <input type="text" id="mod-filter" class="filter-input" value="${a(s)}" placeholder="Filtrar nesta tabela..." />
            </div>
            ${r}
            ${u||'<p class="unit-guidance">Nenhum item encontrado com esse filtro.</p>'}
            <div class="pagination-bar">
              <span>Total: ${n.total} · Página ${n.page} de ${n.pages}</span>
              <div class="a11y-group">
                <button type="button" class="page-btn" id="pg-prev" ${n.page<=1?"disabled":""}>Anterior</button>
                <button type="button" class="page-btn" id="pg-next" ${n.page>=n.pages?"disabled":""}>Próxima</button>
              </div>
            </div>
          </section>
        </div>`,l.querySelectorAll("[data-mod-slug]").forEach(d=>d.addEventListener("click",()=>L(d.dataset.modKind,d.dataset.modSlug,"",1)));let q=document.getElementById("mod-filter");q.addEventListener("input",()=>{clearTimeout(v),v=setTimeout(()=>L(e,t,q.value,1),220)}),document.getElementById("pg-prev")?.addEventListener("click",()=>L(e,t,q.value,n.page-1)),document.getElementById("pg-next")?.addEventListener("click",()=>L(e,t,q.value,n.page+1)),g(l)}catch(n){l.innerHTML=`<div class="standby-panel"><h2>Erro ao carregar Tabelas de Apoio</h2><p>${a(n.message)}. Tente recarregar a página.</p></div>`}}async function C(e=x,t="",s=1){x=e,l.innerHTML='<div class="standby-panel"><p>Carregando Informativos &amp; FAQ...</p></div>';try{let i=b.informativos.map(c=>`
        <button type="button" class="sidebar-btn ${e===`inf:${c.slug}`?"is-active":""}" data-proto-mode="inf:${a(c.slug)}">
          <span>${a(c.titulo)}</span>
        </button>`).join(""),n=`
        <aside class="module-sidebar" aria-label="Índice de informativos e FAQ">
          <div class="sidebar-head">FAQ &amp; ${b.informativos.length} Informativos</div>
          <div class="sidebar-list">
            <button type="button" class="sidebar-btn ${e==="faq"?"is-active":""}" data-proto-mode="faq">
              <span>Dúvidas Frequentes (FAQ)</span>
              <span class="sidebar-count">${A?.total_faq||60}</span>
            </button>
            ${i}
          </div>
        </aside>`,o="";if(e==="faq"){let c=await T("/api/module",{kind:"faq",filter:t,page:s});o=`
          <section class="module-panel" aria-label="Dúvidas Frequentes">
            <div class="module-header">
              <h2>Dúvidas Frequentes</h2>
              <input type="text" id="proto-filter" class="filter-input" value="${a(t)}" placeholder="Filtrar dúvida..." />
            </div>
            <ul class="ledger-list">
              ${c.itens.map(r=>`
                <li class="ledger-item">
                  <div class="ledger-meta">FAQ #${a(r.id)} ${r.codes.map(u=>`· <button type="button" class="code-pill" data-open-code="${a(u)}">${a(u)}</button>`).join(" ")}</div>
                  <div class="ledger-title">${a(r.q)}</div>
                  <div class="ledger-extra">${a(r.a)}</div>
                </li>`).join("")}
            </ul>
            <div class="pagination-bar">
              <span>Total: ${c.total} · Página ${c.page} de ${c.pages}</span>
              <div class="a11y-group">
                <button type="button" class="page-btn" id="pg-prev" ${c.page<=1?"disabled":""}>Anterior</button>
                <button type="button" class="page-btn" id="pg-next" ${c.page>=c.pages?"disabled":""}>Próxima</button>
              </div>
            </div>
          </section>`}else{let c=e.replace(/^inf:/,""),r=await T("/api/module",{kind:"informativo",slug:c});o=`
          <article class="module-panel">
            <div class="module-header">
              <div>
                <span class="section-tag">${a(r.categoria)}</span>
                <h2>${a(r.titulo)}</h2>
              </div>
              <button type="button" class="back-btn" data-proto-mode="faq">Ver FAQ</button>
            </div>
            ${r.codes&&r.codes.length?`<div class="badge-row" style="margin-bottom: 1rem;">
                    <span class="a11y-label">Códigos citados:</span>
                    ${r.codes.map(u=>`<button type="button" class="code-pill" data-open-code="${a(u)}">${a(u)}</button>`).join("")}
                  </div>`:""}
            <div class="article-body">${(r.paragrafos||[]).map(u=>`<p>${a(u)}</p>`).join("")}</div>
          </article>`}l.innerHTML=`<div class="module-layout">${n}${o}</div>`,l.querySelectorAll("[data-proto-mode]").forEach(c=>c.addEventListener("click",()=>C(c.dataset.protoMode,"",1)));let p=document.getElementById("proto-filter");p&&(p.addEventListener("input",()=>{clearTimeout(v),v=setTimeout(()=>C("faq",p.value,1),220)}),document.getElementById("pg-prev")?.addEventListener("click",()=>{let c=parseInt(l.querySelector(".pagination-bar span").textContent.match(/Página (\d+)/)?.[1]||"1",10);C("faq",p.value,c-1)}),document.getElementById("pg-next")?.addEventListener("click",()=>{let c=parseInt(l.querySelector(".pagination-bar span").textContent.match(/Página (\d+)/)?.[1]||"1",10);C("faq",p.value,c+1)})),g(l)}catch(i){l.innerHTML=`<div class="standby-panel"><h2>Erro ao carregar Protocolos</h2><p>${a(i.message)}</p></div>`}}function g(e){e.querySelectorAll("[data-open-code]").forEach(t=>{t.addEventListener("click",()=>{let s=t.dataset.openCode;h("lab",!1),m.value=s,$(s),window.scrollTo({top:0,behavior:"smooth"})})}),e.querySelectorAll("[data-query]").forEach(t=>{t.addEventListener("click",()=>{let s=t.dataset.query;h("lab",!1),m.value=s,$(s)})}),e.querySelectorAll("[data-open-reab]").forEach(t=>{t.addEventListener("click",()=>{h("reabilitacao",!0)})}),e.querySelectorAll("[data-open-table]").forEach(t=>{t.addEventListener("click",()=>{h("tabelas",!1),L("tabela",t.dataset.openTable,"",1)})}),e.querySelectorAll("[data-open-inf]").forEach(t=>{t.addEventListener("click",()=>{h("protocolos",!1),C(`inf:${t.dataset.openInf}`,"",1)})})}async function $(e){let t=String(e||"").trim();if(G.hidden=!t,!t){k();return}try{let s=await T("/api/query",{scope:"lab",lab:f,section:E,q:t});if(s.type==="cema_result")return de(s);if(s.type==="lab_result")return re(s);if(s.type==="lab_search")return pe(s);s.type==="lab_partial"&&(l.innerHTML=`
          <article class="dossier-card">
            <div class="dossier-block">
              <div class="block-head">
                <h3>Códigos em ${a(s.lab_nome||"Hospital CEMA")} contendo "${a(s.digits)}"</h3>
                <span class="block-count">${s.suggestions.length}</span>
              </div>
              ${s.suggestions.length?s.suggestions.map(i=>`
                      <button type="button" class="result-link-btn" data-open-code="${a(i.code)}">
                        <div class="badge-row">
                          <span class="code-pill">${a(i.code)}</span>
                          ${i.secao?`<span class="tag-pill">${a(i.secao)}</span>`:""}
                        </div>
                        <span class="ledger-title">${a(i.nome)}</span>
                      </button>`).join(""):`<p class="unit-guidance">Nenhum código com "${a(s.digits)}" consta neste laboratório.</p>`}
            </div>
          </article>`,g(l))}catch{l.innerHTML=`
        <div class="standby-panel">
          <span class="section-tag">Falha de Conexão</span>
          <h2>Não foi possível consultar o servidor agora.</h2>
          <p>Recarregue a página para renovar a sessão segura.</p>
        </div>`}}function h(e,t=!0){if(D=e,document.querySelectorAll("[data-view]").forEach(s=>{let i=s.dataset.view===e;s.classList.toggle("is-active",i),s.setAttribute("aria-current",i?"page":"false")}),se.hidden=e!=="lab",!!t){if(e==="reabilitacao")return _(w,"");if(e==="tabelas")return L("tabela",S,"",1);if(e==="protocolos")return C(x,"",1);if(m.value.trim())return $(m.value);k()}}O.addEventListener("input",()=>ee(O.value)),document.querySelectorAll("[data-set-theme]").forEach(e=>e.addEventListener("click",()=>W(e.dataset.setTheme))),document.querySelectorAll("[data-set-font]").forEach(e=>e.addEventListener("click",()=>Y(e.dataset.setFont))),document.querySelectorAll("[data-view]").forEach(e=>e.addEventListener("click",()=>h(e.dataset.view,!0))),m.addEventListener("input",()=>{clearTimeout(v),v=setTimeout(()=>$(m.value),160)}),G.addEventListener("click",()=>{m.value="",$(""),m.focus()}),document.addEventListener("keydown",e=>{(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"?(e.preventDefault(),h("lab",!1),m.focus(),m.select()):e.key==="/"&&!["INPUT","TEXTAREA"].includes(document.activeElement?.tagName)?(e.preventDefault(),h("lab",!1),m.focus()):e.key==="Escape"&&document.activeElement===m&&m.value&&(m.value="",$(""))}),W(localStorage.getItem(F)||"light"),Y(localStorage.getItem(P)||"100"),H().catch(()=>{X.textContent="Erro ao conectar à base segura"})})();})();
