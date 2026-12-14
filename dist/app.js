(()=>{(()=>{"use strict";let W="cema_theme_v6",Y="cema_font",Z="rede_active_lab",H="",w=null,E={labs:[],ramais_cats:[],tabelas:[],informativos:[]},K="lab",k=localStorage.getItem(Z)||"cema",O="all",R="regras",M="all",A="",N="faq",S=null,$=0,q=[],be=document.getElementById("lab-command-stage"),x=document.getElementById("command-intro"),Q=document.getElementById("btn-toggle-labs"),V=document.getElementById("lab-picker-wrap"),j=document.getElementById("lab-filter-input"),ee=document.getElementById("lab-chips-grid"),ve=document.getElementById("lab-active-name"),$e=document.getElementById("lab-active-sub"),fe=document.getElementById("busca-lab-nome"),f=document.getElementById("busca-principal"),ae=document.getElementById("btn-limpar"),p=document.getElementById("stage"),_=document.getElementById("sr-status"),te=document.getElementById("meta-stats"),he=document.getElementById("recentes-wrap"),se=document.getElementById("recentes-list");function F(e){!V||!Q||(V.classList.toggle("is-collapsed",!e),Q.setAttribute("aria-expanded",String(e)))}function a(e){let t=document.createElement("div");return t.textContent=e==null?"":String(e),t.innerHTML}function ie(e){return String(e||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim()}function ne(e){document.documentElement.setAttribute("data-theme",e);let t=document.querySelector('meta[name="color-scheme"]');t&&(t.content=e==="light"?"light":"dark"),localStorage.setItem(W,e),document.querySelectorAll("[data-set-theme]").forEach(s=>{s.setAttribute("aria-pressed",String(s.dataset.setTheme===e))})}function oe(e){document.documentElement.setAttribute("data-font",e),localStorage.setItem(Y,e),document.querySelectorAll("[data-set-font]").forEach(t=>{t.setAttribute("aria-pressed",String(t.dataset.setFont===e))})}function z(){return E.labs.find(e=>e.slug===k)||E.labs[0]||{slug:"cema",nome:"Hospital CEMA",subtitulo:"Belém · São Bernardo · AMB 92",total_codigos:4722,secoes:[],informativos:[],unidades:[]}}async function G(){let e=await fetch("/api/session",{credentials:"same-origin"});if(!e.ok)throw new Error("Sessão recusada");let t=await e.json();H=t.token,w=t.meta,E=t.modules,E.labs.some(l=>l.slug===k)||(k="cema"),!A&&E.tabelas.length>0&&(A=E.tabelas[0].slug);let s=w;te.textContent=`${s.total_labs} LABORATÓRIOS · REABILITAÇÃO · ${s.total_ramais||0} RAMAIS · ${s.total_tabelas} TABELAS · ${s.total_faq} FAQ · ${s.total_informativos} INFORMATIVOS`,ce(),K==="lab"&&!f.value.trim()&&P()}async function B(e,t){H||await G();let s=await fetch(e,{method:"POST",headers:{"Content-Type":"application/json","X-Session-Token":H},body:JSON.stringify(t)});if(s.status===403&&(await G(),s=await fetch(e,{method:"POST",headers:{"Content-Type":"application/json","X-Session-Token":H},body:JSON.stringify(t)})),!s.ok)throw new Error(`HTTP ${s.status}`);return s.json()}function le(e=""){let t=ie(e),s=E.labs.filter(l=>!t||ie(`${l.nome} ${l.subtitulo}`).includes(t));ee.innerHTML=s.length?s.map(l=>`
          <button
            type="button"
            class="lab-chip ${l.slug===k?"is-active":""}"
            role="radio"
            aria-checked="${String(l.slug===k)}"
            data-select-lab="${a(l.slug)}"
          >
            ${a(l.nome.replace("Hospital ",""))}
          </button>`).join(""):`<span class="picker-sub">Nenhum laboratório encontrado para "${a(e)}".</span>`,ee.querySelectorAll("[data-select-lab]").forEach(l=>{l.addEventListener("click",()=>ye(l.dataset.selectLab))})}function ce(){let e=z();le(j.value),ve.textContent=e.nome,$e.textContent=`${e.total_codigos.toLocaleString("pt-BR")} códigos · ${e.subtitulo}`,fe.textContent=e.nome,f.placeholder=`Código TUSS ou exame em ${e.nome}...`,O="all"}function ye(e){k=e,O="all",localStorage.setItem(Z,e),ce(),f.value.trim()?I(f.value):P(),f.focus()}function de(e){let t=q.indexOf(e);t!==-1&&q.splice(t,1),q.unshift(e),q.length>5&&q.pop(),he.hidden=q.length===0,se.innerHTML=q.map(s=>`<button type="button" class="recent-chip" data-open-code="${a(s)}">${a(s)}</button>`).join(""),L(se)}function re(e,t,s,l,o){let r="is-sup",g="Não localizado — enviar à supervisão",m="Não dê negativa direta. Encaminhe o pedido para análise da supervisão.";s.length>0?(r="is-ok",g="Consta no contrato da unidade",m="Confira se a descrição corresponde ao pedido médico e lance o código TUSS normalmente."):l&&(r="is-amb",g="Liberado mediante conferência AMB 92",m="Não consta na aba da unidade, mas possui equivalente no Livro AMB 92 abaixo. Batendo com o pedido médico, lance o código TUSS normalmente.",o&&(m+=" (Em SBC, confirmar com a chefia se cirurgias/internações seguem AMB 92.)"));let i=s.length?`<ul class="ledger-list">
          ${s.map(c=>`
            <li class="ledger-item">
              ${c.g?`<div class="ledger-meta">${a(c.g)}${c.m?` · Pacote: ${a(c.m)}`:""}</div>`:""}
              <div class="ledger-title">${a(c.n)}</div>
            </li>`).join("")}
        </ul>`:"";return`
      <section class="unit-column" aria-label="${a(t)}">
        <div class="unit-verdict ${r}">
          <span class="unit-label">${a(e)} · ${a(t)}</span>
          <span class="unit-headline">${a(g)}</span>
        </div>
        <p class="unit-guidance">${a(m)}</p>
        ${i}
      </section>`}function X(e,t=""){if(!e&&!t)return"";let s=[];t&&s.push(t),e?.cockpit?.length&&s.push(`
        <details class="dossier-acc">
          <summary>Nomenclatura no Cockpit &amp; MedCrew <span class="acc-count">${e.cockpit.length}</span></summary>
          <div class="dossier-acc-body">
            <ul class="ledger-list">
              ${e.cockpit.map(o=>`<li class="ledger-item"><div class="ledger-title">${a(o)}</div></li>`).join("")}
            </ul>
          </div>
        </details>`),e?.especiais?.length&&s.push(`
        <details class="dossier-acc">
          <summary>Regras nas Tabelas de Apoio <span class="acc-count">${e.especiais.length}</span></summary>
          <div class="dossier-acc-body">
            <ul class="ledger-list">
              ${e.especiais.map(o=>`
                <li class="ledger-item">
                  <div class="badge-row">
                    ${o.slug==="fisio-multi"||o.slug==="reabilitacao"?`<button type="button" class="code-pill" data-open-reab="1">${a(o.titulo)}</button>`:`<button type="button" class="code-pill" data-open-table="${a(o.slug)}">${a(o.titulo)}</button>`}
                  </div>
                  <div class="ledger-title">${a(o.desc)}</div>
                  ${o.extra?`<div class="ledger-extra">${a(o.extra)}</div>`:""}
                </li>`).join("")}
            </ul>
          </div>
        </details>`),e?.sinonimos?.length&&s.push(`
        <details class="dossier-acc">
          <summary>Sinônimos cadastrados <span class="acc-count">${e.sinonimos.length}</span></summary>
          <div class="dossier-acc-body">
            <ul class="ledger-list">
              ${e.sinonimos.map(o=>`<li class="ledger-item"><div class="ledger-title">${a(o.s)}</div><div class="ledger-extra">${a(o.e)}</div></li>`).join("")}
            </ul>
          </div>
        </details>`);let l=(e?.faqs?.length||0)+(e?.informativos?.length||0);return l>0&&s.push(`
        <details class="dossier-acc">
          <summary>FAQ &amp; Informativos relacionados <span class="acc-count">${l}</span></summary>
          <div class="dossier-acc-body">
            <ul class="ledger-list">
              ${(e.faqs||[]).map(o=>`<li class="ledger-item"><div class="ledger-meta">FAQ #${a(o.id)}</div><div class="ledger-title">${a(o.q)}</div><div class="ledger-extra">${a(o.a)}</div></li>`).join("")}
              ${(e.informativos||[]).map(o=>`
                <li class="ledger-item">
                  <button type="button" class="result-link-btn" data-open-inf="${a(o.slug)}">
                    <span class="tag-pill">${a(o.categoria)}</span>
                    <span class="ledger-title">${a(o.titulo)}</span>
                    <span class="ledger-extra">${a(o.resumo)}</span>
                  </button>
                </li>`).join("")}
            </ul>
          </div>
        </details>`),s.length?`<div class="dossier-accordions">${s.join("")}</div>`:""}function Ee(e){de(e.code);let t=e.cema,s=e.apoio,l=e.nome||s?.nome||"Código não identificado na base";if(!e.found){p.innerHTML=`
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
          </div>
          ${X(s)}
        </article>`,J(e.code),L(p),_.textContent=`Código ${e.code} não consta no contrato do CEMA.`;return}let o=t.a||[],r=o.some(c=>c.l),g=(t.b||[]).length===0||(t.s||[]).length===0,m=t.v?`<div class="supervision-alert" role="alert"><span class="alert-kicker">Ressalva da Supervisão · CEMA</span><span class="alert-body">${a(t.v)}</span></div>`:"",i=`
      <details class="dossier-acc" ${g&&o.length?"open":""}>
        <summary>Equivalência na Tabela AMB 92 (CEMA) <span class="acc-count">${o.length}</span></summary>
        <div class="dossier-acc-body">
          ${o.length?`<p class="amb-rule-callout">
                  <strong>Regra de lançamento:</strong> confira se o exame do pedido médico corresponde a uma destas descrições da AMB 92.
                  Se corresponder, <strong>lance no sistema o código TUSS ${a(e.code)}</strong> — nunca lance o código AMB 92.
                </p>
                <ul class="ledger-list">
                  ${o.map(c=>`<li class="amb-row"><span class="code-pill">${a(c.c)}</span><span>${a(c.d)}</span></li>`).join("")}
                </ul>`:'<p class="unit-guidance">Sem correspondência na tabela De-Para AMB 92.</p>'}
        </div>
      </details>`;p.innerHTML=`
      <article class="dossier-card">
        ${m}
        <div class="dossier-head">
          <span class="section-tag">Hospital CEMA · Código TUSS</span>
          <div class="tuss-code-row">
            <span class="tuss-code-display">${a(e.code)}</span>
            <button type="button" class="copy-trigger" id="btn-copiar">Copiar TUSS</button>
          </div>
          <h2 class="tuss-official-title">${a(l)}</h2>
        </div>

        <div class="units-dossier">
          ${re("I","Belém — Matriz",t.b||[],r,!1)}
          ${re("II","São Bernardo do Campo",t.s||[],r,!0)}
        </div>

        ${X(s,i)}
      </article>`,J(e.code),L(p),_.textContent=`CEMA, código ${e.code}, ${l}.`}function Se(e){de(e.code);let t=e.lab,s=e.apoio,l=s?.nome||e.matches[0]?.n||"Código não identificado na base ANS",o="";if(e.found){let i=[...new Set(e.matches.map(c=>c.s))].join(" · ");o=`
        <div class="verdict-strip is-ok">
          <span class="verdict-kicker">${a(t.nome)} · ${a(i)}</span>
          <span class="verdict-headline">LIBERADO NO CONTRATO DE ${a(t.nome.toUpperCase())}</span>
          <span class="verdict-sub">Confira a descrição abaixo com o pedido médico e lance o código TUSS ${a(e.code)}.</span>
        </div>`}else if(e.other_sections&&e.other_sections.length){let i=[...new Set(e.other_sections.map(c=>c.s))].join(", ");o=`
        <div class="verdict-strip is-amb">
          <span class="verdict-kicker">${a(t.nome)} · Filtro: ${a(e.section)}</span>
          <span class="verdict-headline">CONSTA EM OUTRA CATEGORIA DESTE LABORATÓRIO</span>
          <span class="verdict-sub">Localizado neste mesmo laboratório em: <strong>${a(i)}</strong>.</span>
        </div>`}else o=`
        <div class="verdict-strip is-sup">
          <span class="verdict-kicker">${a(t.nome)} · Ausente na planilha do prestador</span>
          <span class="verdict-headline">NÃO CONSTA NO CONTRATO DE ${a(t.nome.toUpperCase())}</span>
          <span class="verdict-sub">O código ${a(e.code)} não está listado no contrato deste laboratório. Confira as orientações ou encaminhe conforme fluxo do setor.</span>
        </div>`;let r=e.found?e.matches:e.other_sections||[],g=r.length?`<section class="dossier-block">
          <div class="block-head">
            <h3>Registros na Planilha de ${a(t.nome)}</h3>
            <span class="block-count">${r.length}</span>
          </div>
          <ul class="ledger-list">
            ${r.map(i=>`
              <li class="ledger-item">
                <div class="badge-row"><span class="tag-pill">${a(i.s)}</span></div>
                <div class="ledger-title">${a(i.n)}</div>
              </li>`).join("")}
          </ul>
        </section>`:"",m=t.informativos&&t.informativos.length?`<details class="dossier-acc">
            <summary>Informativos específicos de ${a(t.nome)} <span class="acc-count">${t.informativos.length}</span></summary>
            <div class="dossier-acc-body">
              ${t.informativos.map(i=>`
                <button type="button" class="result-link-btn" data-open-inf="${a(i.slug)}">
                  <span class="tag-pill">${a(i.categoria)}</span>
                  <span class="ledger-title">${a(i.titulo)}</span>
                  <span class="ledger-extra">${a(i.resumo)}</span>
                </button>`).join("")}
            </div>
          </details>`:"";p.innerHTML=`
      <article class="dossier-card">
        ${o}
        <div class="dossier-head">
          <span class="section-tag">${a(t.nome)} · Código TUSS</span>
          <div class="tuss-code-row">
            <span class="tuss-code-display">${a(e.code)}</span>
            <button type="button" class="copy-trigger" id="btn-copiar">Copiar TUSS</button>
          </div>
          <h2 class="tuss-official-title">${a(l)}</h2>
        </div>
        ${g}
        ${X(s,m)}
      </article>`,J(e.code),L(p),_.textContent=`${t.nome}: código ${e.code} ${e.found?"consta no contrato":"não consta no contrato"}.`}function Te(e){if(!e.matches.length){p.innerHTML=`
        <div class="standby-panel">
          <span class="section-tag">${a(e.lab_nome)}</span>
          <h2>Nenhum exame encontrado para "${a(e.q)}" neste laboratório</h2>
          <p>A busca está filtrando apenas os códigos liberados em <strong>${a(e.lab_nome)}</strong>.</p>
        </div>`;return}p.innerHTML=`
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
      </article>`,L(p),_.textContent=`${e.matches.length} exames encontrados em ${e.lab_nome}.`}function J(e){let t=document.getElementById("btn-copiar");t&&t.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(e),t.textContent="Copiado",setTimeout(()=>t.textContent="Copiar TUSS",1500)}catch{t.textContent=e}})}function P(){let e=z(),t=e.slug==="cema",s=e.unidades&&e.unidades.length?`<div class="dossier-block" style="padding: 1rem 0 0; margin-top: 1rem;">
            <div class="block-head"><h3>Unidades &amp; Bairros (${e.unidades.length})</h3></div>
            <ul class="ledger-list">
              ${e.unidades.map(o=>`<li class="ledger-item"><div class="ledger-title">${a(o.b)}</div><div class="ledger-extra">${a(o.p)}</div></li>`).join("")}
            </ul>
          </div>`:"",l=t?[{c:"40202429",d:"Laringoscopia / alerta da supervisão"},{c:"40901521",d:"US Ocular / Urgência vs. Eletivo"},{c:"10101039",d:"Consulta em Pronto Socorro"},{c:"10101012",d:"Consulta em Consultório / AMB 92"}]:[{q:"hemograma",d:`Buscar "hemograma" em ${e.nome}`},{q:"vitamina",d:`Buscar "vitamina" em ${e.nome}`},{q:"ressonancia",d:`Buscar "ressonancia" em ${e.nome}`},{q:"ultrassom",d:`Buscar "ultrassom" em ${e.nome}`}];p.innerHTML=`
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
              ${l.map(o=>o.c?`<button type="button" class="sample-row" data-open-code="${a(o.c)}"><span class="sample-code">${a(o.c)}</span><span class="sample-desc">${a(o.d)}</span><span class="sample-arrow">→</span></button>`:`<button type="button" class="sample-row" data-query="${a(o.q)}"><span class="sample-code">${a(o.q.toUpperCase())}</span><span class="sample-desc">${a(o.d)}</span><span class="sample-arrow">→</span></button>`).join("")}
            </div>
          </div>
        </div>
      </div>`,document.getElementById("btn-browse-lab")?.addEventListener("click",()=>Le(e.slug,O,"",1)),L(p)}function ue(e){e.querySelectorAll("[data-copy-inline]").forEach(t=>t.addEventListener("click",async()=>{let s=t.dataset.copyInline,l=t.dataset.copyLabel||t.textContent;t.dataset.copyLabel=l;try{await navigator.clipboard.writeText(s),t.textContent=`${s} · Copiado!`,setTimeout(()=>t.textContent=l,1400)}catch{}}))}async function Le(e,t="all",s="",l=1){let o=z();p.innerHTML=`
      <article class="module-panel">
        <div class="module-header">
          <div>
            <span class="section-tag">Catálogo do Prestador</span>
            <h2 id="lab-cat-title">${a(o.nome)}</h2>
          </div>
          <input type="text" id="lab-cat-filter" class="filter-input" value="${a(s)}" placeholder="Filtrar neste laboratório..." />
        </div>
        <div id="lab-cat-results"><p class="unit-guidance">Carregando catálogo...</p></div>
      </article>`;let r=document.getElementById("lab-cat-filter"),g=document.getElementById("lab-cat-results"),m=document.getElementById("lab-cat-title");async function i(c,h){let v=++$;try{let n=await B("/api/module",{kind:"lab_list",slug:e,section:t,filter:c,page:h});if(v!==$)return;m.textContent=n.nome,g.innerHTML=`
          <ul class="ledger-list">
            ${n.itens.map(d=>`
              <li class="ledger-item">
                <div class="badge-row">
                  <button type="button" class="code-pill" data-open-code="${a(d.c)}">${a(d.c)}</button>
                  <span class="tag-pill">${a(d.s)}</span>
                </div>
                <div class="ledger-title">${a(d.n)}</div>
              </li>`).join("")}
          </ul>
          <div class="pagination-bar">
            <span>Total: ${n.total} · Página ${n.page} de ${n.pages}</span>
            <div class="a11y-group">
              <button type="button" class="page-btn" id="pg-prev" ${n.page<=1?"disabled":""}>Anterior</button>
              <button type="button" class="page-btn" id="pg-next" ${n.page>=n.pages?"disabled":""}>Próxima</button>
            </div>
          </div>`,g.querySelector("#pg-prev")?.addEventListener("click",()=>i(r.value,n.page-1)),g.querySelector("#pg-next")?.addEventListener("click",()=>i(r.value,n.page+1)),L(g)}catch(n){if(v!==$)return;g.innerHTML=`<p class="unit-guidance">Erro ao carregar catálogo: ${a(n.message)}</p>`}}r.addEventListener("input",()=>{clearTimeout(S),S=setTimeout(()=>i(r.value,1),220)}),await i(s,l)}async function Ae(e=R,t=""){R=e,p.innerHTML=`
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
      </div>`;let s=document.getElementById("reab-filter"),l=document.getElementById("reab-results");async function o(r,g){R=r,p.querySelectorAll("[data-reab-sub]").forEach(i=>i.classList.toggle("is-active",i.dataset.reabSub===r));let m=++$;try{let i=await B("/api/module",{kind:"reabilitacao",filter:g});if(m!==$)return;let c=p.querySelector('[data-reab-sub="regras"]'),h=p.querySelector('[data-reab-sub="demais"]');c&&(c.textContent=`Regras de Sessões & Validade (${i.regras.length})`),h&&(h.textContent=`Demais Códigos (${i.demais.length})`);let v="";r==="regras"?v=i.regras.length?`<div class="reab-cards-grid">
                ${i.regras.map(n=>`
                  <article class="reab-card">
                    <div class="reab-card-head">
                      <span class="reab-spec">${a(n.g||"Especialidade")}</span>
                      <div class="reab-meta-right">
                        ${n.validade?`<span class="reab-validity">Validade: ${a(n.validade)}</span>`:""}
                        <button type="button" class="code-pill" data-copy-inline="${a(n.c)}">TUSS ${a(n.c)} · Copiar</button>
                      </div>
                    </div>
                    <h3 class="reab-proc-title">${a(n.n)}</h3>
                    <div class="reab-cols">
                      ${n.sessoes?`<div class="reab-box is-sessions"><span class="reab-box-title">Quantidade de Sessões</span>${a(n.sessoes)}</div>`:""}
                      ${n.atencao?`<div class="reab-box is-attention"><span class="reab-box-title">Atenção Obrigatória</span>${a(n.atencao)}</div>`:""}
                    </div>
                  </article>`).join("")}
              </div>`:`<div class="standby-panel"><p>Nenhuma especialidade encontrada com "${a(g)}".</p></div>`:r==="demais"?v=`
            <article class="module-panel">
              <div class="module-header">
                <h2>Demais Códigos de Reabilitação (${i.demais.length})</h2>
              </div>
              <ul class="ledger-list">
                ${i.demais.map(n=>`
                  <li class="ledger-item">
                    <div class="badge-row"><button type="button" class="code-pill" data-copy-inline="${a(n.c)}">${a(n.c)} · Copiar</button></div>
                    <div class="ledger-title">${a(n.n)}</div>
                  </li>`).join("")}
              </ul>
            </article>`:i.informativo&&(v=`
            <article class="module-panel">
              <div class="module-header">
                <div>
                  <span class="section-tag">Orientação Oficial</span>
                  <h2>${a(i.informativo.titulo)}</h2>
                </div>
              </div>
              <div class="article-body">
                ${(i.informativo.paragrafos||[]).map(n=>`<p>${a(n)}</p>`).join("")}
              </div>
            </article>`),l.innerHTML=v,ue(l)}catch(i){if(m!==$)return;l.innerHTML=`<div class="standby-panel"><h2>Erro ao carregar Reabilitação</h2><p>${a(i.message)}</p></div>`}}p.querySelectorAll("[data-reab-sub]").forEach(r=>r.addEventListener("click",()=>o(r.dataset.reabSub,s.value))),s.addEventListener("input",()=>{clearTimeout(S);let r=R==="informativo"?"regras":R;S=setTimeout(()=>o(r,s.value),200)}),await o(e,t)}async function Ce(e=M,t="",s=1){M=e;let l=E.ramais_cats||[],o=l.reduce((i,c)=>i+(c.total||0),0);p.innerHTML=`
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
            <button type="button" class="sec-pill ${e==="all"?"is-active":""}" data-ramal-cat="all">Todos (${o||w?.total_ramais||295})</button>
            ${l.map(i=>`
              <button type="button" class="sec-pill ${e===i.nome?"is-active":""}" data-ramal-cat="${a(i.nome)}">${a(i.nome)} (${i.total})</button>`).join("")}
          </div>
        </div>
        <div id="ramais-results"><div class="standby-panel"><p>Carregando Ramais &amp; Setores de Apoio...</p></div></div>
      </div>`;let r=document.getElementById("ramais-filter"),g=document.getElementById("ramais-results");async function m(i,c,h){M=i,p.querySelectorAll("[data-ramal-cat]").forEach(n=>n.classList.toggle("is-active",n.dataset.ramalCat===i));let v=++$;try{let n=await B("/api/module",{kind:"ramais",section:i,filter:c,page:h});if(v!==$)return;if(!n.itens.length){g.innerHTML=`<div class="standby-panel"><p>Nenhum ramal ou setor encontrado com "${a(c)}".</p></div>`;return}let d=n.itens.map(u=>{let T=u.contato&&u.contato!=="Informação sem ramal preenchido"&&u.contato!=="Ramal não informado na planilha";return`
              <article class="ramal-card">
                <div class="ramal-card-top">
                  <span class="ramal-sub">${a(u.subsecao)}</span>
                  <span class="tag-pill">${a(u.categoria)}</span>
                </div>
                <h3 class="ramal-title">${a(u.titulo)}</h3>
                ${u.contato?`<div class="ramal-contact-row">
                        <span class="ramal-contact-val">${a(u.contato)}</span>
                        ${T?`<button type="button" class="copy-trigger" data-copy-inline="${a(u.contato)}">Copiar</button>`:""}
                      </div>`:""}
                ${u.observacao?`<p class="ramal-obs">${a(u.observacao)}</p>`:""}
                ${u.extra?`<p class="ramal-obs">${a(u.extra)}</p>`:""}
              </article>`}).join("");g.innerHTML=`
          <div class="ramais-grid">${d}</div>
          <div class="pagination-bar">
            <span>Total: ${n.total} · Página ${n.page} de ${n.pages}</span>
            <div class="a11y-group">
              <button type="button" class="page-btn" id="pg-prev" ${n.page<=1?"disabled":""}>Anterior</button>
              <button type="button" class="page-btn" id="pg-next" ${n.page>=n.pages?"disabled":""}>Próxima</button>
            </div>
          </div>`,g.querySelector("#pg-prev")?.addEventListener("click",()=>m(M,r.value,n.page-1)),g.querySelector("#pg-next")?.addEventListener("click",()=>m(M,r.value,n.page+1)),ue(g)}catch(n){if(v!==$)return;g.innerHTML=`<div class="standby-panel"><h2>Erro ao carregar Ramais</h2><p>${a(n.message)}</p></div>`}}p.querySelectorAll("[data-ramal-cat]").forEach(i=>i.addEventListener("click",()=>m(i.dataset.ramalCat,r.value,1))),r.addEventListener("input",()=>{clearTimeout(S),S=setTimeout(()=>m(M,r.value,1),200)}),await m(e,t,s)}async function pe(e="tabela",t=A,s="",l=1){!t&&e==="tabela"&&(t=E.tabelas[0]?.slug||"ressonancia"),A=e==="tabela"?t:e;let o=[{kind:"siglas",slug:"siglas",titulo:"Siglas Médicas",count:w?.total_siglas||""},{kind:"sinonimos",slug:"sinonimos",titulo:"Tabela de Sinônimos",count:w?.total_sinonimos||""},...E.tabelas.map(d=>({kind:"tabela",slug:d.slug,titulo:d.titulo,count:d.count}))],r=e==="siglas"?"Siglas Médicas":e==="sinonimos"?"Tabela de Sinônimos":E.tabelas.find(d=>d.slug===t)?.titulo||"Tabela de Apoio",g=o.map(d=>`
      <button type="button" class="sidebar-btn ${d.slug===A?"is-active":""}" data-mod-kind="${a(d.kind)}" data-mod-slug="${a(d.slug)}">
        <span>${a(d.titulo)}</span>
        <span class="sidebar-count">${a(d.count)}</span>
      </button>`).join("");p.innerHTML=`
      <div class="module-layout">
        <aside class="module-sidebar" aria-label="Índice de tabelas de apoio">
          <div class="sidebar-head">${E.tabelas.length} Tabelas + Siglas &amp; Sinônimos</div>
          <div class="sidebar-list">${g}</div>
        </aside>
        <section class="module-panel" aria-label="${a(r)}">
          <div class="module-header">
            <h2 id="mod-title">${a(r)}</h2>
            <input type="text" id="mod-filter" class="filter-input" value="${a(s)}" placeholder="Filtrar nesta tabela..." />
          </div>
          <div id="mod-results"><p class="unit-guidance">Carregando tabela de apoio...</p></div>
        </section>
      </div>`;let m=document.getElementById("mod-filter"),i=document.getElementById("mod-results"),c=document.getElementById("mod-title"),h=e,v=t;async function n(d,u,T,U){h=d,v=u,A=d==="tabela"?u:d,p.querySelectorAll("[data-mod-slug]").forEach(b=>b.classList.toggle("is-active",b.dataset.modSlug===A));let ge=++$;try{let b=await B("/api/module",{kind:d,slug:u,filter:T,page:U});if(ge!==$)return;let ke=d==="siglas"?"Siglas Médicas":d==="sinonimos"?"Tabela de Sinônimos":b.titulo;c.textContent=ke;let Me=b.notas&&b.notas.length?`<div class="notes-box"><strong>Regras e alertas da aba:</strong><ul>${b.notas.map(y=>`<li>${a(y)}</li>`).join("")}</ul></div>`:"",D="";d==="siglas"?D=`<ul class="ledger-list">${b.itens.map(y=>`<li class="amb-row"><span class="code-pill">${a(y.s)}</span><span>${a(y.d)}</span></li>`).join("")}</ul>`:d==="sinonimos"?D=`<ul class="ledger-list">${b.itens.map(y=>`<li class="ledger-item"><div class="badge-row"><button type="button" class="code-pill" data-open-code="${a(y.c)}">${a(y.c)}</button><span class="ledger-extra">${a(y.e)}</span></div><div class="ledger-title">${a(y.s)}</div></li>`).join("")}</ul>`:D=`<ul class="ledger-list">${b.itens.map(y=>`<li class="ledger-item"><div class="badge-row"><button type="button" class="code-pill" data-open-code="${a(y.c)}">${a(y.c)}</button>${y.g?`<span class="tag-pill">${a(y.g)}</span>`:""}</div><div class="ledger-title">${a(y.n)}</div>${y.x?`<div class="ledger-extra">${a(y.x)}</div>`:""}</li>`).join("")}</ul>`,i.innerHTML=`
          ${Me}
          ${b.itens.length?D:'<p class="unit-guidance">Nenhum item encontrado com esse filtro.</p>'}
          <div class="pagination-bar">
            <span>Total: ${b.total} · Página ${b.page} de ${b.pages}</span>
            <div class="a11y-group">
              <button type="button" class="page-btn" id="pg-prev" ${b.page<=1?"disabled":""}>Anterior</button>
              <button type="button" class="page-btn" id="pg-next" ${b.page>=b.pages?"disabled":""}>Próxima</button>
            </div>
          </div>`,i.querySelector("#pg-prev")?.addEventListener("click",()=>n(h,v,m.value,b.page-1)),i.querySelector("#pg-next")?.addEventListener("click",()=>n(h,v,m.value,b.page+1)),L(i)}catch(b){if(ge!==$)return;i.innerHTML=`<p class="unit-guidance">Erro ao carregar Tabelas de Apoio: ${a(b.message)}.</p>`}}p.querySelectorAll("[data-mod-slug]").forEach(d=>d.addEventListener("click",()=>{m.value="",n(d.dataset.modKind,d.dataset.modSlug,"",1)})),m.addEventListener("input",()=>{clearTimeout(S),S=setTimeout(()=>n(h,v,m.value,1),220)}),await n(e,t,s,l)}async function me(e=N,t="",s=1){N=e;let l=E.informativos.map(c=>`
      <button type="button" class="sidebar-btn ${e===`inf:${c.slug}`?"is-active":""}" data-proto-mode="inf:${a(c.slug)}">
        <span>${a(c.titulo)}</span>
      </button>`).join(""),o=`
      <aside class="module-sidebar" aria-label="Índice de informativos e FAQ">
        <div class="sidebar-head">FAQ &amp; ${E.informativos.length} Informativos</div>
        <div class="sidebar-list">
          <button type="button" class="sidebar-btn ${e==="faq"?"is-active":""}" data-proto-mode="faq">
            <span>Dúvidas Frequentes (FAQ)</span>
            <span class="sidebar-count">${w?.total_faq||60}</span>
          </button>
          ${l}
        </div>
      </aside>`;p.innerHTML=`
      <div class="module-layout">
        ${o}
        <div id="proto-main">
          <section class="module-panel"><p class="unit-guidance">Carregando Informativos &amp; FAQ...</p></section>
        </div>
      </div>`;let r=document.getElementById("proto-main");function g(c){r.innerHTML=`
        <section class="module-panel" aria-label="Dúvidas Frequentes">
          <div class="module-header">
            <h2>Dúvidas Frequentes</h2>
            <input type="text" id="proto-filter" class="filter-input" value="${a(c)}" placeholder="Filtrar dúvida..." />
          </div>
          <div id="proto-results"><p class="unit-guidance">Carregando perguntas...</p></div>
        </section>`;let h=document.getElementById("proto-filter");h.addEventListener("input",()=>{clearTimeout(S),S=setTimeout(()=>m(h.value,1),220)})}async function m(c,h){let v=++$,n=document.getElementById("proto-filter"),d=document.getElementById("proto-results");if(d)try{let u=await B("/api/module",{kind:"faq",filter:c,page:h});if(v!==$)return;d.innerHTML=`
          ${u.itens.length?`<ul class="ledger-list">
                  ${u.itens.map(T=>`
                    <li class="ledger-item">
                      <div class="ledger-meta">FAQ #${a(T.id)} ${T.codes.map(U=>`· <button type="button" class="code-pill" data-open-code="${a(U)}">${a(U)}</button>`).join(" ")}</div>
                      <div class="ledger-title">${a(T.q)}</div>
                      <div class="ledger-extra">${a(T.a)}</div>
                    </li>`).join("")}
                </ul>`:`<p class="unit-guidance">Nenhuma dúvida encontrada para "${a(c)}".</p>`}
          <div class="pagination-bar">
            <span>Total: ${u.total} · Página ${u.page} de ${u.pages}</span>
            <div class="a11y-group">
              <button type="button" class="page-btn" id="pg-prev" ${u.page<=1?"disabled":""}>Anterior</button>
              <button type="button" class="page-btn" id="pg-next" ${u.page>=u.pages?"disabled":""}>Próxima</button>
            </div>
          </div>`,d.querySelector("#pg-prev")?.addEventListener("click",()=>m(n?n.value:c,u.page-1)),d.querySelector("#pg-next")?.addEventListener("click",()=>m(n?n.value:c,u.page+1)),L(d)}catch(u){if(v!==$)return;d.innerHTML=`<p class="unit-guidance">Erro ao carregar FAQ: ${a(u.message)}</p>`}}async function i(c,h="",v=1){if(N=c,p.querySelectorAll(".module-sidebar [data-proto-mode]").forEach(d=>d.classList.toggle("is-active",d.dataset.protoMode===c)),c==="faq"){document.getElementById("proto-filter")||g(h),await m(h,v);return}let n=++$;try{let d=c.replace(/^inf:/,""),u=await B("/api/module",{kind:"informativo",slug:d});if(n!==$)return;r.innerHTML=`
          <article class="module-panel">
            <div class="module-header">
              <div>
                <span class="section-tag">${a(u.categoria)}</span>
                <h2>${a(u.titulo)}</h2>
              </div>
              <button type="button" class="back-btn" id="btn-back-faq">Ver FAQ</button>
            </div>
            ${u.codes&&u.codes.length?`<div class="badge-row" style="margin-bottom: 1rem;">
                    <span class="a11y-label">Códigos citados:</span>
                    ${u.codes.map(T=>`<button type="button" class="code-pill" data-open-code="${a(T)}">${a(T)}</button>`).join("")}
                  </div>`:""}
            <div class="article-body">${(u.paragrafos||[]).map(T=>`<p>${a(T)}</p>`).join("")}</div>
          </article>`,r.querySelector("#btn-back-faq")?.addEventListener("click",()=>i("faq","",1)),L(r)}catch(d){if(n!==$)return;r.innerHTML=`<div class="standby-panel"><h2>Erro ao carregar Protocolo</h2><p>${a(d.message)}</p></div>`}}p.querySelectorAll(".module-sidebar [data-proto-mode]").forEach(c=>c.addEventListener("click",()=>i(c.dataset.protoMode,"",1))),await i(e,t,s)}function L(e){e.querySelectorAll("[data-open-code]").forEach(t=>{t.addEventListener("click",()=>{let s=t.dataset.openCode;C("lab",!1),f.value=s,I(s),window.scrollTo({top:0,behavior:"smooth"})})}),e.querySelectorAll("[data-query]").forEach(t=>{t.addEventListener("click",()=>{let s=t.dataset.query;C("lab",!1),f.value=s,I(s)})}),e.querySelectorAll("[data-open-reab]").forEach(t=>{t.addEventListener("click",()=>{C("reabilitacao",!0)})}),e.querySelectorAll("[data-open-table]").forEach(t=>{t.addEventListener("click",()=>{C("tabelas",!1),pe("tabela",t.dataset.openTable,"",1)})}),e.querySelectorAll("[data-open-inf]").forEach(t=>{t.addEventListener("click",()=>{C("protocolos",!1),me(`inf:${t.dataset.openInf}`,"",1)})})}async function I(e){let t=String(e||"").trim();if(ae.hidden=!t,!t){x&&(x.hidden=!1),F(!0),P();return}x&&(x.hidden=!0),F(!1);try{let s=await B("/api/query",{scope:"lab",lab:k,section:O,q:t});if(s.type==="cema_result")return Ee(s);if(s.type==="lab_result")return Se(s);if(s.type==="lab_search")return Te(s);s.type==="lab_partial"&&(p.innerHTML=`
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
          </article>`,L(p))}catch{p.innerHTML=`
        <div class="standby-panel">
          <span class="section-tag">Falha de Conexão</span>
          <h2>Não foi possível consultar o servidor agora.</h2>
          <p>Recarregue a página para renovar a sessão segura.</p>
        </div>`}}function C(e,t=!0){if(clearTimeout(S),$+=1,K=e,document.querySelectorAll("[data-view]").forEach(s=>{let l=s.dataset.view===e;s.classList.toggle("is-active",l),s.setAttribute("aria-current",l?"page":"false")}),be.hidden=e!=="lab",p.classList.toggle("is-wide",e!=="lab"),!!t){if(e==="reabilitacao")return Ae(R,"");if(e==="ramais")return Ce(M,"",1);if(e==="tabelas")return pe("tabela",A,"",1);if(e==="protocolos")return me(N,"",1);if(f.value.trim())return I(f.value);x&&(x.hidden=!1),F(!0),P()}}Q?.addEventListener("click",()=>{let e=V.classList.contains("is-collapsed");F(e),e&&j?.focus()}),j.addEventListener("input",()=>le(j.value)),document.querySelectorAll("[data-set-theme]").forEach(e=>e.addEventListener("click",()=>ne(e.dataset.setTheme))),document.querySelectorAll("[data-set-font]").forEach(e=>e.addEventListener("click",()=>oe(e.dataset.setFont))),document.querySelectorAll("[data-view]").forEach(e=>e.addEventListener("click",()=>C(e.dataset.view,!0))),f.addEventListener("input",()=>{clearTimeout(S),S=setTimeout(()=>I(f.value),160)}),ae.addEventListener("click",()=>{f.value="",I(""),f.focus()}),document.addEventListener("keydown",e=>{(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"?(e.preventDefault(),C("lab",!1),f.focus(),f.select()):e.key==="/"&&!["INPUT","TEXTAREA"].includes(document.activeElement?.tagName)?(e.preventDefault(),C("lab",!1),f.focus()):e.key==="Escape"&&document.activeElement===f&&f.value&&(f.value="",I(""))}),ne(localStorage.getItem(W)||"dark"),oe(localStorage.getItem(Y)||"100"),G().catch(()=>{te.textContent="Erro ao conectar à base segura"})})();})();
