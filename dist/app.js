(()=>{(()=>{"use strict";let z="cema_theme",G="cema_font",X="rede_active_lab",x="",w=null,E={labs:[],ramais_cats:[],tabelas:[],informativos:[]},J="lab",k=localStorage.getItem(X)||"cema",H="all",R="regras",M="all",C="",O="faq",S=null,$=0,q=[],pe=document.getElementById("lab-command-stage"),P=document.getElementById("lab-filter-input"),W=document.getElementById("lab-chips-grid"),ue=document.getElementById("lab-active-name"),me=document.getElementById("lab-active-sub"),ge=document.getElementById("busca-lab-nome"),f=document.getElementById("busca-principal"),Y=document.getElementById("btn-limpar"),m=document.getElementById("stage"),N=document.getElementById("sr-status"),Z=document.getElementById("meta-stats"),be=document.getElementById("recentes-wrap"),K=document.getElementById("recentes-list");function a(e){let t=document.createElement("div");return t.textContent=e==null?"":String(e),t.innerHTML}function ee(e){return String(e||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim()}function ae(e){document.documentElement.setAttribute("data-theme",e),localStorage.setItem(z,e),document.querySelectorAll("[data-set-theme]").forEach(t=>{t.setAttribute("aria-pressed",String(t.dataset.setTheme===e))})}function te(e){document.documentElement.setAttribute("data-font",e),localStorage.setItem(G,e),document.querySelectorAll("[data-set-font]").forEach(t=>{t.setAttribute("aria-pressed",String(t.dataset.setFont===e))})}function U(){return E.labs.find(e=>e.slug===k)||E.labs[0]||{slug:"cema",nome:"Hospital CEMA",subtitulo:"Belém · São Bernardo · AMB 92",total_codigos:4722,secoes:[],informativos:[],unidades:[]}}async function D(){let e=await fetch("/api/session",{credentials:"same-origin"});if(!e.ok)throw new Error("Sessão recusada");let t=await e.json();x=t.token,w=t.meta,E=t.modules,E.labs.some(l=>l.slug===k)||(k="cema"),!C&&E.tabelas.length>0&&(C=E.tabelas[0].slug);let s=w;Z.textContent=`${s.total_labs} LABORATÓRIOS · REABILITAÇÃO · ${s.total_ramais||0} RAMAIS · ${s.total_tabelas} TABELAS · ${s.total_faq} FAQ · ${s.total_informativos} INFORMATIVOS`,ie(),J==="lab"&&!f.value.trim()&&j()}async function I(e,t){x||await D();let s=await fetch(e,{method:"POST",headers:{"Content-Type":"application/json","X-Session-Token":x},body:JSON.stringify(t)});if(s.status===403&&(await D(),s=await fetch(e,{method:"POST",headers:{"Content-Type":"application/json","X-Session-Token":x},body:JSON.stringify(t)})),!s.ok)throw new Error(`HTTP ${s.status}`);return s.json()}function se(e=""){let t=ee(e),s=E.labs.filter(l=>!t||ee(`${l.nome} ${l.subtitulo}`).includes(t));W.innerHTML=s.length?s.map(l=>`
          <button
            type="button"
            class="lab-chip ${l.slug===k?"is-active":""}"
            role="radio"
            aria-checked="${String(l.slug===k)}"
            data-select-lab="${a(l.slug)}"
          >
            ${a(l.nome.replace("Hospital ",""))}
          </button>`).join(""):`<span class="picker-sub">Nenhum laboratório encontrado para "${a(e)}".</span>`,W.querySelectorAll("[data-select-lab]").forEach(l=>{l.addEventListener("click",()=>ve(l.dataset.selectLab))})}function ie(){let e=U();se(P.value),ue.textContent=e.nome,me.textContent=`${e.total_codigos.toLocaleString("pt-BR")} códigos · ${e.subtitulo}`,ge.textContent=e.nome,f.placeholder=`Código TUSS ou exame em ${e.nome}...`,H="all"}function ve(e){k=e,H="all",localStorage.setItem(X,e),ie(),f.value.trim()?B(f.value):j(),f.focus()}function oe(e){let t=q.indexOf(e);t!==-1&&q.splice(t,1),q.unshift(e),q.length>5&&q.pop(),be.hidden=q.length===0,K.innerHTML=q.map(s=>`<button type="button" class="recent-chip" data-open-code="${a(s)}">${a(s)}</button>`).join(""),L(K)}function ne(e,t,s,l,n){let d="is-sup",g="Não localizado — enviar à supervisão",u="Não dê negativa direta. Encaminhe o pedido para análise da supervisão.";s.length>0?(d="is-ok",g="Consta no contrato da unidade",u="Confira se a descrição corresponde ao pedido médico e lance o código TUSS normalmente."):l&&(d="is-amb",g="Liberado mediante conferência AMB 92",u="Não consta na aba da unidade, mas possui equivalente no Livro AMB 92 abaixo. Batendo com o pedido médico, lance o código TUSS normalmente.",n&&(u+=" (Em SBC, confirmar com a chefia se cirurgias/internações seguem AMB 92.)"));let o=s.length?`<ul class="ledger-list">
          ${s.map(r=>`
            <li class="ledger-item">
              ${r.g?`<div class="ledger-meta">${a(r.g)}${r.m?` · Pacote: ${a(r.m)}`:""}</div>`:""}
              <div class="ledger-title">${a(r.n)}</div>
            </li>`).join("")}
        </ul>`:"";return`
      <section class="unit-column" aria-label="${a(t)}">
        <div class="unit-verdict ${d}">
          <span class="unit-label">${a(e)} · ${a(t)}</span>
          <span class="unit-headline">${a(g)}</span>
        </div>
        <p class="unit-guidance">${a(u)}</p>
        ${o}
      </section>`}function Q(e){if(!e)return"";let t=e.especiais&&e.especiais.length?`<section class="dossier-block">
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
          </section>`:"",l=e.faqs&&e.faqs.length||e.informativos&&e.informativos.length?`<section class="dossier-block">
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
          </section>`:"";return t+s+l}function $e(e){oe(e.code);let t=e.cema,s=e.apoio,l=e.nome||s?.nome||"Código não identificado na base";if(!e.found){m.innerHTML=`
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
            <h2 class="tuss-official-title">${a(l)}</h2>
            ${s?.cockpit?.length?`<div class="cockpit-aliases"><strong>Cockpit &amp; MedCrew:</strong> ${a(s.cockpit.join(" | "))}</div>`:""}
          </div>
          ${Q(s)}
        </article>`,V(e.code),L(m),N.textContent=`Código ${e.code} não consta no contrato do CEMA.`;return}let n=t.a||[],d=n.some(u=>u.l),g=t.v?`<div class="supervision-alert" role="alert"><span class="alert-kicker">Ressalva da Supervisão · CEMA</span><span class="alert-body">${a(t.v)}</span></div>`:"";m.innerHTML=`
      <article class="dossier-card">
        ${g}
        <div class="dossier-head">
          <span class="section-tag">Hospital CEMA · Código TUSS</span>
          <div class="tuss-code-row">
            <span class="tuss-code-display">${a(e.code)}</span>
            <button type="button" class="copy-trigger" id="btn-copiar">Copiar TUSS</button>
          </div>
          <h2 class="tuss-official-title">${a(l)}</h2>
          ${s?.cockpit?.length?`<div class="cockpit-aliases"><strong>Cockpit &amp; MedCrew:</strong> ${a(s.cockpit.join(" | "))}</div>`:""}
        </div>

        <div class="units-dossier">
          ${ne("I","Belém — Matriz",t.b||[],d,!1)}
          ${ne("II","São Bernardo do Campo",t.s||[],d,!0)}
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
                  ${n.map(u=>`<li class="amb-row"><span class="code-pill">${a(u.c)}</span><span>${a(u.d)}</span></li>`).join("")}
                </ul>`:'<p class="unit-guidance">Sem correspondência na tabela De-Para AMB 92.</p>'}
        </section>
        ${Q(s)}
      </article>`,V(e.code),L(m),N.textContent=`CEMA, código ${e.code}, ${l}.`}function fe(e){oe(e.code);let t=e.lab,s=e.apoio,l=s?.nome||e.matches[0]?.n||"Código não identificado na base ANS",n="";if(e.found){let o=[...new Set(e.matches.map(r=>r.s))].join(" · ");n=`
        <div class="verdict-strip is-ok">
          <span class="verdict-kicker">${a(t.nome)} · ${a(o)}</span>
          <span class="verdict-headline">CONSTA NO CONTRATO DE ${a(t.nome.toUpperCase())}</span>
          <span class="verdict-sub">Confira a descrição abaixo com o pedido médico e lance o código TUSS ${a(e.code)}.</span>
        </div>`}else if(e.other_sections&&e.other_sections.length){let o=[...new Set(e.other_sections.map(r=>r.s))].join(", ");n=`
        <div class="verdict-strip is-amb">
          <span class="verdict-kicker">${a(t.nome)} · Filtro: ${a(e.section)}</span>
          <span class="verdict-headline">NÃO CONSTA EM "${a(e.section.toUpperCase())}", MAS CONSTA EM OUTRA CATEGORIA DESTE LAB</span>
          <span class="verdict-sub">Localizado neste mesmo laboratório em: <strong>${a(o)}</strong>.</span>
        </div>`}else n=`
        <div class="verdict-strip is-sup">
          <span class="verdict-kicker">${a(t.nome)} · Ausente na planilha do prestador</span>
          <span class="verdict-headline">NÃO CONSTA NO CONTRATO DE ${a(t.nome.toUpperCase())}</span>
          <span class="verdict-sub">O código ${a(e.code)} não está listado no contrato deste laboratório. Confira as orientações ou encaminhe conforme fluxo do setor.</span>
        </div>`;let d=e.found?e.matches:e.other_sections||[],g=d.length?`<section class="dossier-block">
          <div class="block-head">
            <h3>Registros na Planilha de ${a(t.nome)}</h3>
            <span class="block-count">${d.length}</span>
          </div>
          <ul class="ledger-list">
            ${d.map(o=>`
              <li class="ledger-item">
                <div class="badge-row"><span class="tag-pill">${a(o.s)}</span></div>
                <div class="ledger-title">${a(o.n)}</div>
              </li>`).join("")}
          </ul>
        </section>`:"",u=t.informativos&&t.informativos.length?`<section class="dossier-block">
            <div class="block-head"><h3>Informativos Específicos deste Prestador</h3></div>
            <div>
              ${t.informativos.map(o=>`
                <button type="button" class="result-link-btn" data-open-inf="${a(o.slug)}">
                  <span class="tag-pill">${a(o.categoria)}</span>
                  <span class="ledger-title">${a(o.titulo)}</span>
                  <span class="ledger-extra">${a(o.resumo)}</span>
                </button>`).join("")}
            </div>
          </section>`:"";m.innerHTML=`
      <article class="dossier-card">
        ${n}
        <div class="dossier-head">
          <span class="section-tag">${a(t.nome)} · Código TUSS</span>
          <div class="tuss-code-row">
            <span class="tuss-code-display">${a(e.code)}</span>
            <button type="button" class="copy-trigger" id="btn-copiar">Copiar TUSS</button>
          </div>
          <h2 class="tuss-official-title">${a(l)}</h2>
          ${s?.cockpit?.length?`<div class="cockpit-aliases"><strong>Cockpit &amp; MedCrew:</strong> ${a(s.cockpit.join(" | "))}</div>`:""}
        </div>
        ${g}
        ${u}
        ${Q(s)}
      </article>`,V(e.code),L(m),N.textContent=`${t.nome}: código ${e.code} ${e.found?"consta no contrato":"não consta no contrato"}.`}function he(e){if(!e.matches.length){m.innerHTML=`
        <div class="standby-panel">
          <span class="section-tag">${a(e.lab_nome)}</span>
          <h2>Nenhum exame encontrado para "${a(e.q)}" neste laboratório</h2>
          <p>A busca está filtrando apenas os códigos liberados em <strong>${a(e.lab_nome)}</strong>.</p>
        </div>`;return}m.innerHTML=`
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
      </article>`,L(m),N.textContent=`${e.matches.length} exames encontrados em ${e.lab_nome}.`}function V(e){let t=document.getElementById("btn-copiar");t&&t.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(e),t.textContent="Copiado",setTimeout(()=>t.textContent="Copiar TUSS",1500)}catch{t.textContent=e}})}function j(){let e=U(),t=e.slug==="cema",s=e.unidades&&e.unidades.length?`<div class="dossier-block" style="padding: 1rem 0 0; margin-top: 1rem;">
            <div class="block-head"><h3>Unidades &amp; Bairros (${e.unidades.length})</h3></div>
            <ul class="ledger-list">
              ${e.unidades.map(n=>`<li class="ledger-item"><div class="ledger-title">${a(n.b)}</div><div class="ledger-extra">${a(n.p)}</div></li>`).join("")}
            </ul>
          </div>`:"",l=t?[{c:"40202429",d:"Laringoscopia / alerta da supervisão"},{c:"40901521",d:"US Ocular / Urgência vs. Eletivo"},{c:"10101039",d:"Consulta em Pronto Socorro"},{c:"10101012",d:"Consulta em Consultório / AMB 92"}]:[{q:"hemograma",d:`Buscar "hemograma" em ${e.nome}`},{q:"vitamina",d:`Buscar "vitamina" em ${e.nome}`},{q:"ressonancia",d:`Buscar "ressonancia" em ${e.nome}`},{q:"ultrassom",d:`Buscar "ultrassom" em ${e.nome}`}];m.innerHTML=`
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
              ${l.map(n=>n.c?`<button type="button" class="sample-row" data-open-code="${a(n.c)}"><span class="sample-code">${a(n.c)}</span><span class="sample-desc">${a(n.d)}</span><span class="sample-arrow">→</span></button>`:`<button type="button" class="sample-row" data-query="${a(n.q)}"><span class="sample-code">${a(n.q.toUpperCase())}</span><span class="sample-desc">${a(n.d)}</span><span class="sample-arrow">→</span></button>`).join("")}
            </div>
          </div>
        </div>
      </div>`,document.getElementById("btn-browse-lab")?.addEventListener("click",()=>ye(e.slug,H,"",1)),L(m)}function le(e){e.querySelectorAll("[data-copy-inline]").forEach(t=>t.addEventListener("click",async()=>{let s=t.dataset.copyInline,l=t.dataset.copyLabel||t.textContent;t.dataset.copyLabel=l;try{await navigator.clipboard.writeText(s),t.textContent=`${s} · Copiado!`,setTimeout(()=>t.textContent=l,1400)}catch{}}))}async function ye(e,t="all",s="",l=1){let n=U();m.innerHTML=`
      <article class="module-panel">
        <div class="module-header">
          <div>
            <span class="section-tag">Catálogo do Prestador</span>
            <h2 id="lab-cat-title">${a(n.nome)}</h2>
          </div>
          <input type="text" id="lab-cat-filter" class="filter-input" value="${a(s)}" placeholder="Filtrar neste laboratório..." />
        </div>
        <div id="lab-cat-results"><p class="unit-guidance">Carregando catálogo...</p></div>
      </article>`;let d=document.getElementById("lab-cat-filter"),g=document.getElementById("lab-cat-results"),u=document.getElementById("lab-cat-title");async function o(r,h){let v=++$;try{let i=await I("/api/module",{kind:"lab_list",slug:e,section:t,filter:r,page:h});if(v!==$)return;u.textContent=i.nome,g.innerHTML=`
          <ul class="ledger-list">
            ${i.itens.map(c=>`
              <li class="ledger-item">
                <div class="badge-row">
                  <button type="button" class="code-pill" data-open-code="${a(c.c)}">${a(c.c)}</button>
                  <span class="tag-pill">${a(c.s)}</span>
                </div>
                <div class="ledger-title">${a(c.n)}</div>
              </li>`).join("")}
          </ul>
          <div class="pagination-bar">
            <span>Total: ${i.total} · Página ${i.page} de ${i.pages}</span>
            <div class="a11y-group">
              <button type="button" class="page-btn" id="pg-prev" ${i.page<=1?"disabled":""}>Anterior</button>
              <button type="button" class="page-btn" id="pg-next" ${i.page>=i.pages?"disabled":""}>Próxima</button>
            </div>
          </div>`,g.querySelector("#pg-prev")?.addEventListener("click",()=>o(d.value,i.page-1)),g.querySelector("#pg-next")?.addEventListener("click",()=>o(d.value,i.page+1)),L(g)}catch(i){if(v!==$)return;g.innerHTML=`<p class="unit-guidance">Erro ao carregar catálogo: ${a(i.message)}</p>`}}d.addEventListener("input",()=>{clearTimeout(S),S=setTimeout(()=>o(d.value,1),220)}),await o(s,l)}async function Ee(e=R,t=""){R=e,m.innerHTML=`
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
            <button type="button" class="sec-pill ${e==="regras"?"is-active":""}" data-reab-sub="regras">Regras de Sessões &amp; Validade</button>
            <button type="button" class="sec-pill ${e==="demais"?"is-active":""}" data-reab-sub="demais">Demais Códigos</button>
            <button type="button" class="sec-pill ${e==="informativo"?"is-active":""}" data-reab-sub="informativo">Informativo Oficial</button>
          </div>
        </div>
        <div id="reab-results"><div class="standby-panel"><p>Carregando Reabilitação &amp; Equipe Multi...</p></div></div>
      </div>`;let s=document.getElementById("reab-filter"),l=document.getElementById("reab-results");async function n(d,g){R=d,m.querySelectorAll("[data-reab-sub]").forEach(o=>o.classList.toggle("is-active",o.dataset.reabSub===d));let u=++$;try{let o=await I("/api/module",{kind:"reabilitacao",filter:g});if(u!==$)return;let r=m.querySelector('[data-reab-sub="regras"]'),h=m.querySelector('[data-reab-sub="demais"]');r&&(r.textContent=`Regras de Sessões & Validade (${o.regras.length})`),h&&(h.textContent=`Demais Códigos (${o.demais.length})`);let v="";d==="regras"?v=o.regras.length?`<div class="reab-cards-grid">
                ${o.regras.map(i=>`
                  <article class="reab-card">
                    <div class="reab-card-head">
                      <span class="reab-spec">${a(i.g||"Especialidade")}</span>
                      <div class="reab-meta-right">
                        ${i.validade?`<span class="reab-validity">Validade: ${a(i.validade)}</span>`:""}
                        <button type="button" class="code-pill" data-copy-inline="${a(i.c)}">TUSS ${a(i.c)} · Copiar</button>
                      </div>
                    </div>
                    <h3 class="reab-proc-title">${a(i.n)}</h3>
                    <div class="reab-cols">
                      ${i.sessoes?`<div class="reab-box is-sessions"><span class="reab-box-title">Quantidade de Sessões</span>${a(i.sessoes)}</div>`:""}
                      ${i.atencao?`<div class="reab-box is-attention"><span class="reab-box-title">Atenção Obrigatória</span>${a(i.atencao)}</div>`:""}
                    </div>
                  </article>`).join("")}
              </div>`:`<div class="standby-panel"><p>Nenhuma especialidade encontrada com "${a(g)}".</p></div>`:d==="demais"?v=`
            <article class="module-panel">
              <div class="module-header">
                <h2>Demais Códigos de Reabilitação (${o.demais.length})</h2>
              </div>
              <ul class="ledger-list">
                ${o.demais.map(i=>`
                  <li class="ledger-item">
                    <div class="badge-row"><button type="button" class="code-pill" data-copy-inline="${a(i.c)}">${a(i.c)} · Copiar</button></div>
                    <div class="ledger-title">${a(i.n)}</div>
                  </li>`).join("")}
              </ul>
            </article>`:o.informativo&&(v=`
            <article class="module-panel">
              <div class="module-header">
                <div>
                  <span class="section-tag">Orientação Oficial</span>
                  <h2>${a(o.informativo.titulo)}</h2>
                </div>
              </div>
              <div class="article-body">
                ${(o.informativo.paragrafos||[]).map(i=>`<p>${a(i)}</p>`).join("")}
              </div>
            </article>`),l.innerHTML=v,le(l)}catch(o){if(u!==$)return;l.innerHTML=`<div class="standby-panel"><h2>Erro ao carregar Reabilitação</h2><p>${a(o.message)}</p></div>`}}m.querySelectorAll("[data-reab-sub]").forEach(d=>d.addEventListener("click",()=>n(d.dataset.reabSub,s.value))),s.addEventListener("input",()=>{clearTimeout(S);let d=R==="informativo"?"regras":R;S=setTimeout(()=>n(d,s.value),200)}),await n(e,t)}async function Se(e=M,t="",s=1){M=e;let l=E.ramais_cats||[],n=l.reduce((o,r)=>o+(r.total||0),0);m.innerHTML=`
      <div class="reab-shell">
        <div class="reab-topbar">
          <div class="module-header" style="border-bottom: 0; padding-bottom: 0; margin-bottom: 0;">
            <div>
              <span class="section-tag">Recepções · Hospitais · Exames · Cirurgias · Assiste/PAD · Médicos Tutores</span>
              <h2>Ramais &amp; Setores de Apoio</h2>
            </div>
            <input type="text" id="ramais-filter" class="filter-input" value="${a(t)}" placeholder="Buscar setor, unidade, ramal, e-mail ou médico..." />
          </div>
          <div class="reab-subtabs" role="group" aria-label="Categorias de Ramais">
            <button type="button" class="sec-pill ${e==="all"?"is-active":""}" data-ramal-cat="all">Todos (${n||w?.total_ramais||295})</button>
            ${l.map(o=>`
              <button type="button" class="sec-pill ${e===o.nome?"is-active":""}" data-ramal-cat="${a(o.nome)}">${a(o.nome)} (${o.total})</button>`).join("")}
          </div>
        </div>
        <div id="ramais-results"><div class="standby-panel"><p>Carregando Ramais &amp; Setores de Apoio...</p></div></div>
      </div>`;let d=document.getElementById("ramais-filter"),g=document.getElementById("ramais-results");async function u(o,r,h){M=o,m.querySelectorAll("[data-ramal-cat]").forEach(i=>i.classList.toggle("is-active",i.dataset.ramalCat===o));let v=++$;try{let i=await I("/api/module",{kind:"ramais",section:o,filter:r,page:h});if(v!==$)return;if(!i.itens.length){g.innerHTML=`<div class="standby-panel"><p>Nenhum ramal ou setor encontrado com "${a(r)}".</p></div>`;return}let c=i.itens.map(p=>{let T=p.contato&&p.contato!=="Informação sem ramal preenchido"&&p.contato!=="Ramal não informado na planilha";return`
              <article class="ramal-card">
                <div class="ramal-card-top">
                  <span class="ramal-sub">${a(p.subsecao)}</span>
                  <span class="tag-pill">${a(p.categoria)}</span>
                </div>
                <h3 class="ramal-title">${a(p.titulo)}</h3>
                ${p.contato?`<div class="ramal-contact-row">
                        <span class="ramal-contact-val">${a(p.contato)}</span>
                        ${T?`<button type="button" class="copy-trigger" data-copy-inline="${a(p.contato)}">Copiar</button>`:""}
                      </div>`:""}
                ${p.observacao?`<p class="ramal-obs">${a(p.observacao)}</p>`:""}
                ${p.extra?`<p class="ramal-obs">${a(p.extra)}</p>`:""}
              </article>`}).join("");g.innerHTML=`
          <div class="ramais-grid">${c}</div>
          <div class="pagination-bar">
            <span>Total: ${i.total} · Página ${i.page} de ${i.pages}</span>
            <div class="a11y-group">
              <button type="button" class="page-btn" id="pg-prev" ${i.page<=1?"disabled":""}>Anterior</button>
              <button type="button" class="page-btn" id="pg-next" ${i.page>=i.pages?"disabled":""}>Próxima</button>
            </div>
          </div>`,g.querySelector("#pg-prev")?.addEventListener("click",()=>u(M,d.value,i.page-1)),g.querySelector("#pg-next")?.addEventListener("click",()=>u(M,d.value,i.page+1)),le(g)}catch(i){if(v!==$)return;g.innerHTML=`<div class="standby-panel"><h2>Erro ao carregar Ramais</h2><p>${a(i.message)}</p></div>`}}m.querySelectorAll("[data-ramal-cat]").forEach(o=>o.addEventListener("click",()=>u(o.dataset.ramalCat,d.value,1))),d.addEventListener("input",()=>{clearTimeout(S),S=setTimeout(()=>u(M,d.value,1),200)}),await u(e,t,s)}async function ce(e="tabela",t=C,s="",l=1){!t&&e==="tabela"&&(t=E.tabelas[0]?.slug||"ressonancia"),C=e==="tabela"?t:e;let n=[{kind:"siglas",slug:"siglas",titulo:"Siglas Médicas",count:w?.total_siglas||""},{kind:"sinonimos",slug:"sinonimos",titulo:"Tabela de Sinônimos",count:w?.total_sinonimos||""},...E.tabelas.map(c=>({kind:"tabela",slug:c.slug,titulo:c.titulo,count:c.count}))],d=e==="siglas"?"Siglas Médicas":e==="sinonimos"?"Tabela de Sinônimos":E.tabelas.find(c=>c.slug===t)?.titulo||"Tabela de Apoio",g=n.map(c=>`
      <button type="button" class="sidebar-btn ${c.slug===C?"is-active":""}" data-mod-kind="${a(c.kind)}" data-mod-slug="${a(c.slug)}">
        <span>${a(c.titulo)}</span>
        <span class="sidebar-count">${a(c.count)}</span>
      </button>`).join("");m.innerHTML=`
      <div class="module-layout">
        <aside class="module-sidebar" aria-label="Índice de tabelas de apoio">
          <div class="sidebar-head">${E.tabelas.length} Tabelas + Siglas &amp; Sinônimos</div>
          <div class="sidebar-list">${g}</div>
        </aside>
        <section class="module-panel" aria-label="${a(d)}">
          <div class="module-header">
            <h2 id="mod-title">${a(d)}</h2>
            <input type="text" id="mod-filter" class="filter-input" value="${a(s)}" placeholder="Filtrar nesta tabela..." />
          </div>
          <div id="mod-results"><p class="unit-guidance">Carregando tabela de apoio...</p></div>
        </section>
      </div>`;let u=document.getElementById("mod-filter"),o=document.getElementById("mod-results"),r=document.getElementById("mod-title"),h=e,v=t;async function i(c,p,T,_){h=c,v=p,C=c==="tabela"?p:c,m.querySelectorAll("[data-mod-slug]").forEach(b=>b.classList.toggle("is-active",b.dataset.modSlug===C));let re=++$;try{let b=await I("/api/module",{kind:c,slug:p,filter:T,page:_});if(re!==$)return;let Te=c==="siglas"?"Siglas Médicas":c==="sinonimos"?"Tabela de Sinônimos":b.titulo;r.textContent=Te;let Le=b.notas&&b.notas.length?`<div class="notes-box"><strong>Regras e alertas da aba:</strong><ul>${b.notas.map(y=>`<li>${a(y)}</li>`).join("")}</ul></div>`:"",F="";c==="siglas"?F=`<ul class="ledger-list">${b.itens.map(y=>`<li class="amb-row"><span class="code-pill">${a(y.s)}</span><span>${a(y.d)}</span></li>`).join("")}</ul>`:c==="sinonimos"?F=`<ul class="ledger-list">${b.itens.map(y=>`<li class="ledger-item"><div class="badge-row"><button type="button" class="code-pill" data-open-code="${a(y.c)}">${a(y.c)}</button><span class="ledger-extra">${a(y.e)}</span></div><div class="ledger-title">${a(y.s)}</div></li>`).join("")}</ul>`:F=`<ul class="ledger-list">${b.itens.map(y=>`<li class="ledger-item"><div class="badge-row"><button type="button" class="code-pill" data-open-code="${a(y.c)}">${a(y.c)}</button>${y.g?`<span class="tag-pill">${a(y.g)}</span>`:""}</div><div class="ledger-title">${a(y.n)}</div>${y.x?`<div class="ledger-extra">${a(y.x)}</div>`:""}</li>`).join("")}</ul>`,o.innerHTML=`
          ${Le}
          ${b.itens.length?F:'<p class="unit-guidance">Nenhum item encontrado com esse filtro.</p>'}
          <div class="pagination-bar">
            <span>Total: ${b.total} · Página ${b.page} de ${b.pages}</span>
            <div class="a11y-group">
              <button type="button" class="page-btn" id="pg-prev" ${b.page<=1?"disabled":""}>Anterior</button>
              <button type="button" class="page-btn" id="pg-next" ${b.page>=b.pages?"disabled":""}>Próxima</button>
            </div>
          </div>`,o.querySelector("#pg-prev")?.addEventListener("click",()=>i(h,v,u.value,b.page-1)),o.querySelector("#pg-next")?.addEventListener("click",()=>i(h,v,u.value,b.page+1)),L(o)}catch(b){if(re!==$)return;o.innerHTML=`<p class="unit-guidance">Erro ao carregar Tabelas de Apoio: ${a(b.message)}.</p>`}}m.querySelectorAll("[data-mod-slug]").forEach(c=>c.addEventListener("click",()=>{u.value="",i(c.dataset.modKind,c.dataset.modSlug,"",1)})),u.addEventListener("input",()=>{clearTimeout(S),S=setTimeout(()=>i(h,v,u.value,1),220)}),await i(e,t,s,l)}async function de(e=O,t="",s=1){O=e;let l=E.informativos.map(r=>`
      <button type="button" class="sidebar-btn ${e===`inf:${r.slug}`?"is-active":""}" data-proto-mode="inf:${a(r.slug)}">
        <span>${a(r.titulo)}</span>
      </button>`).join(""),n=`
      <aside class="module-sidebar" aria-label="Índice de informativos e FAQ">
        <div class="sidebar-head">FAQ &amp; ${E.informativos.length} Informativos</div>
        <div class="sidebar-list">
          <button type="button" class="sidebar-btn ${e==="faq"?"is-active":""}" data-proto-mode="faq">
            <span>Dúvidas Frequentes (FAQ)</span>
            <span class="sidebar-count">${w?.total_faq||60}</span>
          </button>
          ${l}
        </div>
      </aside>`;m.innerHTML=`
      <div class="module-layout">
        ${n}
        <div id="proto-main">
          <section class="module-panel"><p class="unit-guidance">Carregando Informativos &amp; FAQ...</p></section>
        </div>
      </div>`;let d=document.getElementById("proto-main");function g(r){d.innerHTML=`
        <section class="module-panel" aria-label="Dúvidas Frequentes">
          <div class="module-header">
            <h2>Dúvidas Frequentes</h2>
            <input type="text" id="proto-filter" class="filter-input" value="${a(r)}" placeholder="Filtrar dúvida..." />
          </div>
          <div id="proto-results"><p class="unit-guidance">Carregando perguntas...</p></div>
        </section>`;let h=document.getElementById("proto-filter");h.addEventListener("input",()=>{clearTimeout(S),S=setTimeout(()=>u(h.value,1),220)})}async function u(r,h){let v=++$,i=document.getElementById("proto-filter"),c=document.getElementById("proto-results");if(c)try{let p=await I("/api/module",{kind:"faq",filter:r,page:h});if(v!==$)return;c.innerHTML=`
          ${p.itens.length?`<ul class="ledger-list">
                  ${p.itens.map(T=>`
                    <li class="ledger-item">
                      <div class="ledger-meta">FAQ #${a(T.id)} ${T.codes.map(_=>`· <button type="button" class="code-pill" data-open-code="${a(_)}">${a(_)}</button>`).join(" ")}</div>
                      <div class="ledger-title">${a(T.q)}</div>
                      <div class="ledger-extra">${a(T.a)}</div>
                    </li>`).join("")}
                </ul>`:`<p class="unit-guidance">Nenhuma dúvida encontrada para "${a(r)}".</p>`}
          <div class="pagination-bar">
            <span>Total: ${p.total} · Página ${p.page} de ${p.pages}</span>
            <div class="a11y-group">
              <button type="button" class="page-btn" id="pg-prev" ${p.page<=1?"disabled":""}>Anterior</button>
              <button type="button" class="page-btn" id="pg-next" ${p.page>=p.pages?"disabled":""}>Próxima</button>
            </div>
          </div>`,c.querySelector("#pg-prev")?.addEventListener("click",()=>u(i?i.value:r,p.page-1)),c.querySelector("#pg-next")?.addEventListener("click",()=>u(i?i.value:r,p.page+1)),L(c)}catch(p){if(v!==$)return;c.innerHTML=`<p class="unit-guidance">Erro ao carregar FAQ: ${a(p.message)}</p>`}}async function o(r,h="",v=1){if(O=r,m.querySelectorAll(".module-sidebar [data-proto-mode]").forEach(c=>c.classList.toggle("is-active",c.dataset.protoMode===r)),r==="faq"){document.getElementById("proto-filter")||g(h),await u(h,v);return}let i=++$;try{let c=r.replace(/^inf:/,""),p=await I("/api/module",{kind:"informativo",slug:c});if(i!==$)return;d.innerHTML=`
          <article class="module-panel">
            <div class="module-header">
              <div>
                <span class="section-tag">${a(p.categoria)}</span>
                <h2>${a(p.titulo)}</h2>
              </div>
              <button type="button" class="back-btn" id="btn-back-faq">Ver FAQ</button>
            </div>
            ${p.codes&&p.codes.length?`<div class="badge-row" style="margin-bottom: 1rem;">
                    <span class="a11y-label">Códigos citados:</span>
                    ${p.codes.map(T=>`<button type="button" class="code-pill" data-open-code="${a(T)}">${a(T)}</button>`).join("")}
                  </div>`:""}
            <div class="article-body">${(p.paragrafos||[]).map(T=>`<p>${a(T)}</p>`).join("")}</div>
          </article>`,d.querySelector("#btn-back-faq")?.addEventListener("click",()=>o("faq","",1)),L(d)}catch(c){if(i!==$)return;d.innerHTML=`<div class="standby-panel"><h2>Erro ao carregar Protocolo</h2><p>${a(c.message)}</p></div>`}}m.querySelectorAll(".module-sidebar [data-proto-mode]").forEach(r=>r.addEventListener("click",()=>o(r.dataset.protoMode,"",1))),await o(e,t,s)}function L(e){e.querySelectorAll("[data-open-code]").forEach(t=>{t.addEventListener("click",()=>{let s=t.dataset.openCode;A("lab",!1),f.value=s,B(s),window.scrollTo({top:0,behavior:"smooth"})})}),e.querySelectorAll("[data-query]").forEach(t=>{t.addEventListener("click",()=>{let s=t.dataset.query;A("lab",!1),f.value=s,B(s)})}),e.querySelectorAll("[data-open-reab]").forEach(t=>{t.addEventListener("click",()=>{A("reabilitacao",!0)})}),e.querySelectorAll("[data-open-table]").forEach(t=>{t.addEventListener("click",()=>{A("tabelas",!1),ce("tabela",t.dataset.openTable,"",1)})}),e.querySelectorAll("[data-open-inf]").forEach(t=>{t.addEventListener("click",()=>{A("protocolos",!1),de(`inf:${t.dataset.openInf}`,"",1)})})}async function B(e){let t=String(e||"").trim();if(Y.hidden=!t,!t){j();return}try{let s=await I("/api/query",{scope:"lab",lab:k,section:H,q:t});if(s.type==="cema_result")return $e(s);if(s.type==="lab_result")return fe(s);if(s.type==="lab_search")return he(s);s.type==="lab_partial"&&(m.innerHTML=`
          <article class="dossier-card">
            <div class="dossier-block">
              <div class="block-head">
                <h3>Códigos em ${a(s.lab_nome||"Hospital CEMA")} contendo "${a(s.digits)}"</h3>
                <span class="block-count">${s.suggestions.length}</span>
              </div>
              ${s.suggestions.length?s.suggestions.map(l=>`
                      <button type="button" class="result-link-btn" data-open-code="${a(l.code)}">
                        <div class="badge-row">
                          <span class="code-pill">${a(l.code)}</span>
                          ${l.secao?`<span class="tag-pill">${a(l.secao)}</span>`:""}
                        </div>
                        <span class="ledger-title">${a(l.nome)}</span>
                      </button>`).join(""):`<p class="unit-guidance">Nenhum código com "${a(s.digits)}" consta neste laboratório.</p>`}
            </div>
          </article>`,L(m))}catch{m.innerHTML=`
        <div class="standby-panel">
          <span class="section-tag">Falha de Conexão</span>
          <h2>Não foi possível consultar o servidor agora.</h2>
          <p>Recarregue a página para renovar a sessão segura.</p>
        </div>`}}function A(e,t=!0){if(clearTimeout(S),$+=1,J=e,document.querySelectorAll("[data-view]").forEach(s=>{let l=s.dataset.view===e;s.classList.toggle("is-active",l),s.setAttribute("aria-current",l?"page":"false")}),pe.hidden=e!=="lab",!!t){if(e==="reabilitacao")return Ee(R,"");if(e==="ramais")return Se(M,"",1);if(e==="tabelas")return ce("tabela",C,"",1);if(e==="protocolos")return de(O,"",1);if(f.value.trim())return B(f.value);j()}}P.addEventListener("input",()=>se(P.value)),document.querySelectorAll("[data-set-theme]").forEach(e=>e.addEventListener("click",()=>ae(e.dataset.setTheme))),document.querySelectorAll("[data-set-font]").forEach(e=>e.addEventListener("click",()=>te(e.dataset.setFont))),document.querySelectorAll("[data-view]").forEach(e=>e.addEventListener("click",()=>A(e.dataset.view,!0))),f.addEventListener("input",()=>{clearTimeout(S),S=setTimeout(()=>B(f.value),160)}),Y.addEventListener("click",()=>{f.value="",B(""),f.focus()}),document.addEventListener("keydown",e=>{(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"?(e.preventDefault(),A("lab",!1),f.focus(),f.select()):e.key==="/"&&!["INPUT","TEXTAREA"].includes(document.activeElement?.tagName)?(e.preventDefault(),A("lab",!1),f.focus()):e.key==="Escape"&&document.activeElement===f&&f.value&&(f.value="",B(""))}),ae(localStorage.getItem(z)||"light"),te(localStorage.getItem(G)||"100"),D().catch(()=>{Z.textContent="Erro ao conectar à base segura"})})();})();
