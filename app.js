const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

const STORAGE_KEY = 'neopilot-enfermagem-state-v1';
const FAV_KEY = 'neopilot-enfermagem-favs-v1';
const NOTES_KEY = 'neopilot-enfermagem-notes-v1';

const seed = {
  route: 'home',
  role: 'Enfermeiro',
  activeRn: 1,
  checks: {},
  extras: [{ date: '2026-08-03', start: '19:00', end: '07:00', hours: 12, sector: 'UTI Neonatal' }],
  rns: [
    {
      id: 1,
      name: 'Miguel Henrique',
      bed: '05',
      status: 'Estável',
      ga: '31s2d',
      weight: '1.540 g',
      day: 'D12',
      resp: 'CPAP Bubble · PEEP 5 · FiO2 25%',
      diet: 'SOG · 24 ml / 3h',
      device: 'PICC MSD · D2',
      therapy: 'Fototerapia · D2',
      pending: ['Evolução de enfermagem', 'Gasometria 06:00'],
      meds: [{ name: 'Ampicilina', current: 3, total: 7, next: '20:00' }, { name: 'Gentamicina', current: 3, total: 7, next: '22:00' }, { name: 'Cafeína', next: '08:00' }],
      events: [['19:00', 'Dieta + SSVV', true], ['20:00', 'Ampicilina + decúbito', false], ['22:00', 'Gentamicina + dieta', false]]
    },
    {
      id: 2,
      name: 'RN de Ana',
      bed: '02',
      status: 'Atenção',
      ga: '34s0d',
      weight: '1.980 g',
      day: 'D6',
      resp: 'Ar ambiente · Sat 98%',
      diet: 'VO/SOG · 30 ml / 3h',
      device: 'AVP MSE · D1',
      therapy: 'Sem fototerapia',
      pending: ['Reavaliar aceitação da dieta'],
      meds: [{ name: 'Oxacilina', current: 5, total: 7, next: '18:00' }],
      events: [['18:00', 'Oxacilina', false], ['19:00', 'Dieta', false], ['21:00', 'SSVV', false]]
    },
    {
      id: 3,
      name: 'RN de Lucas',
      bed: '07',
      status: 'Estável',
      ga: '29s5d',
      weight: '1.220 g',
      day: 'D18',
      resp: 'VNI · FiO2 28%',
      diet: 'SOG · 18 ml / 3h',
      device: 'PICC MSE · D5',
      therapy: 'Incubadora aquecida',
      pending: ['Curativo PICC vence hoje'],
      meds: [{ name: 'Vancomicina', current: 8, total: 10, next: '20:00' }],
      events: [['20:00', 'Vancomicina', false], ['21:00', 'Mudança de decúbito', false], ['22:00', 'Dieta', false]]
    }
  ]
};

const manual = {
  sections: [
    ['organizacao', 'Organização', '#ff82e3'],
    ['avaliacao', 'Avaliação neonatal', '#67d8ff'],
    ['respiratorio', 'Respiratório', '#6f8bff'],
    ['acessos', 'Acessos', '#b18cff'],
    ['medicacoes', 'Medicações', '#ffd166'],
    ['nutricao', 'Nutrição', '#59e0b3'],
    ['emergencias', 'Emergências', '#ff6b8a'],
    ['ccih', 'CCIH', '#c89cff']
  ],
  cards: [
    ['organizacao', 'Início do plantão', 'Receber passagem; conferir identificação, prescrição, acessos, bombas, dieta, suporte respiratório, exames pendentes e materiais de emergência.', '', 'Prazos de troca e validade variam por fabricante, CCIH e POP local.'],
    ['organizacao', 'Leito seguro', 'Monitor, oxigênio, vácuo, ventilação manual, bombas e identificação devem estar disponíveis e funcionais conforme rotina local.', '', 'Documente pendências e acione manutenção quando necessário.'],
    ['organizacao', 'Carrinho de emergência', 'Conferir lacre, validade, via aérea, ventilação, acesso vascular e medicamentos; registrar conferência conforme rotina.', '', 'Use checklist institucional.'],
    ['avaliacao', 'Sinais vitais', 'Interpretar FC, FR, temperatura, pressão arterial e saturação conforme idade gestacional, idade pós-natal, condição clínica e metas prescritas.', '', 'Valor isolado raramente conta a história inteira.'],
    ['avaliacao', 'Temperatura', 'Meta clínica usual de normotermia: 36,5 a 37,5 C; investigar causas de hipo ou hipertermia conforme protocolo.', '', 'Ambiente térmico e manipulação influenciam muito o RN.'],
    ['avaliacao', 'Dor - NIPS', 'Avalia expressão facial, choro, padrão respiratório, braços, pernas e estado de alerta. Usar escore conforme protocolo e reavaliar após intervenção.', '', 'Registre resposta à medida instituída.'],
    ['respiratorio', 'Oxigenoterapia', 'Usar a menor FiO2 capaz de atingir a meta individual prescrita. Evitar hipoxemia e hiperóxia.', '', 'Acompanhe tendência, não apenas um ponto.'],
    ['respiratorio', 'CPAP', 'Monitorar interface, pressão prescrita, FiO2, escape, conforto e integridade de septo e pele.', '', 'Ajuste de interface reduz lesão e falha de suporte.'],
    ['respiratorio', 'TOT - segurança', 'Conferir marcação externa, fixação, permeabilidade e posição documentada; suspeita de deslocamento exige avaliação imediata.', 'Deterioração súbita pode indicar obstrução, deslocamento ou pneumotórax.', 'Avalie primeiro o RN, depois circuito/equipamento.'],
    ['acessos', 'PICC', 'Manter técnica asséptica, curativo íntegro, conexões mínimas e rastrear comprimento externo conforme protocolo. Avaliar necessidade diariamente.', '', 'Comunicar mudança de comprimento externo.'],
    ['acessos', 'Extravasamento', 'Interromper infusão ao suspeitar; não retirar automaticamente o dispositivo antes de verificar protocolo do medicamento.', 'Alguns medicamentos exigem aspiração ou antídoto pelo próprio cateter.', 'Acione equipe e farmácia conforme substância.'],
    ['medicacoes', '10 certos', 'Paciente, medicamento, dose, via, horário, registro, forma, orientação, resposta e validade: adaptar à política institucional.', '', 'Nunca use este app como fonte única de dose ou diluição.'],
    ['medicacoes', 'Dupla checagem', 'Aplicar para medicamentos de alta vigilância e situações definidas pelo hospital; conferir peso, concentração, cálculo, bomba e via.', '', 'Registre conforme norma local.'],
    ['medicacoes', 'Vasoativos', 'Exigem bomba, identificação inequívoca, monitorização hemodinâmica e atenção rigorosa ao acesso.', 'Concentrações e doses devem vir de protocolo/prescrição institucional.', 'Evite manipulações desnecessárias.'],
    ['nutricao', 'Dieta enteral', 'Conferir paciente, produto, volume, via, horário e prescrição; observar tolerância clínica.', '', 'Resíduo gástrico não deve ser interpretado isoladamente.'],
    ['nutricao', 'Sonda gástrica', 'Conferir fixação e posição pelo método definido no protocolo antes do uso; não usar ausculta isolada como método universal.', '', 'Documente método e achados.'],
    ['emergencias', 'Deterioração clínica', 'Priorizar via aérea, respiração, circulação, temperatura e glicemia; acionar suporte conforme critérios da unidade.', 'Mudança clínica aguda exige avaliação imediata.', 'Use SBAR ao comunicar.'],
    ['emergencias', 'Reanimação neonatal', 'Ventilação efetiva é central na reanimação neonatal. Seguir algoritmo oficial vigente e treinamento da equipe.', 'Não usar valores memorizados de cartões antigos.', 'Prepare material e faça briefing.'],
    ['ccih', '5 momentos', 'Higienizar mãos antes do contato; antes de procedimento asséptico; após risco de fluidos; após contato; após tocar entorno.', '', 'A medida simples que mais aparece quando tudo dá certo.'],
    ['ccih', 'Bundle de cateter', 'Higiene de mãos, técnica asséptica, antissepsia adequada, manutenção segura e retirada assim que desnecessário.', '', 'Avalie necessidade diariamente.']
  ],
  flows: [
    ['Deterioração respiratória', ['Olhar o RN: cor, esforço, FC e SatO2', 'Checar via aérea/interface e posicionamento', 'Checar circuito, fonte de gases e equipamento', 'Aplicar suporte prescrito/protocolo', 'Reavaliar resposta e comunicar ajuda']],
    ['Suspeita de sepse', ['Reconhecer mudança clínica', 'Monitorizar e garantir acesso/estabilidade', 'Coletar exames conforme prescrição sem atrasar tratamento', 'Administrar antimicrobianos prescritos no tempo definido', 'Reavaliar perfusão, respiração, glicemia e evolução']],
    ['Extravasamento', ['Parar infusão', 'Identificar substância e extensão', 'Preservar cateter até consultar protocolo específico', 'Acionar equipe/farmácia conforme substância', 'Documentar, tratar e acompanhar pele/perfusão']],
    ['Alta segura', ['Confirmar estabilidade e plano médico', 'Conferir alimentação, medicações e dispositivos', 'Revisar vacinas, triagens e seguimentos', 'Ensinar sinais de alerta aos cuidadores', 'Entregar documentação e registrar orientação']]
  ]
};

let state = loadState();
let manualSection = 'todos';
let manualQuery = '';
let currentResult = { evolution: '', prescription: '' };
let deferredPrompt = null;

function loadState() {
  try {
    return Object.assign(structuredClone(seed), JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'));
  } catch {
    return structuredClone(seed);
  }
}
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function favs() {
  try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch { return []; }
}
function saveFavs(items) { localStorage.setItem(FAV_KEY, JSON.stringify(items)); }
function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove('show'), 1600);
}
function clean(value) { return String(value || '').trim().replace(/\s+/g, ' '); }
function sentence(value) {
  const text = clean(value);
  if (!text) return '';
  return /[.!?]$/.test(text) ? text : `${text}.`;
}
function statusClass(status) { return status === 'Atenção' ? 'warn' : status === 'Crítico' ? 'danger' : ''; }
function activeRn() { return state.rns.find(rn => rn.id === state.activeRn) || state.rns[0]; }

function routeTo(route) {
  state.route = route;
  saveState();
  render();
  $('#app').focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function render() {
  $$('.nav-item, [data-route]').forEach(btn => btn.classList.toggle('active', btn.dataset.route === state.route));
  const views = {
    home: renderHome,
    rns: renderRns,
    evolution: renderEvolution,
    manual: renderManual,
    schedule: renderSchedule
  };
  $('#app').innerHTML = `<section class="view">${(views[state.route] || renderHome)()}</section>`;
  bindView();
}

function renderHome() {
  const pendingCount = state.rns.reduce((total, rn) => total + rn.pending.length, 0);
  const nextEvents = state.rns.flatMap(rn => rn.events.filter(e => !e[2]).map(e => ({ rn, time: e[0], label: e[1] }))).slice(0, 5);
  return `
    <section class="hero">
      <div>
        <span class="eyebrow"><span class="pulse-dot"></span> Offline-ready · Dados locais</span>
        <h1>Plantão neonatal em um só lugar</h1>
        <p>RNs, agenda, evolução, prescrição, manual de bolso, checklists, escala e anotações com uma experiência fluida para o celular.</p>
        <div class="hero-actions">
          <button class="btn" type="button" data-route="rns">Ver painel dos RNs</button>
          <button class="btn secondary" type="button" data-route="evolution">Gerar evolução</button>
          <button class="btn ghost" type="button" data-open-notes>Notas</button>
        </div>
      </div>
      <div class="hero-art">
        <img src="./icons/android/launchericon-512x512.png" alt="" />
      </div>
    </section>

    <div class="grid three">
      <article class="metric"><span>RNs acompanhados</span><strong>${state.rns.length}</strong><small>${state.rns.filter(r => r.status === 'Atenção').length} em atenção</small></article>
      <article class="metric"><span>Pendências</span><strong>${pendingCount}</strong><small>Evolução, exames e cuidados</small></article>
      <article class="metric"><span>Extras no mês</span><strong>${state.extras.length}</strong><small>${state.extras.reduce((sum, e) => sum + Number(e.hours || 0), 0)} horas registradas</small></article>
    </div>

    <div class="section-head">
      <div><h2>Próximas ações</h2><p>Agenda consolidada dos RNs de demonstração.</p></div>
      <button class="btn small secondary" type="button" data-route="schedule">Escala</button>
    </div>
    <div class="timeline">
      ${nextEvents.map(event => `
        <article class="event">
          <span class="event-time">${event.time}</span>
          <div><strong>Leito ${event.rn.bed} · ${event.label}</strong><div class="muted">${event.rn.name} · ${event.rn.resp}</div></div>
          <button class="btn small ghost" type="button" data-route="rns">Abrir</button>
        </article>
      `).join('')}
    </div>

    <div class="section-head"><div><h2>Atalhos inteligentes</h2><p>Fluxos rápidos para o plantão.</p></div></div>
    <div class="grid two">
      <button class="card chip-button" type="button" data-route="manual"><strong>Manual de bolso</strong><br><span class="muted">Busca, favoritos e fluxos</span></button>
      <button class="card chip-button" type="button" data-template="sepse"><strong>Modelo sepse neonatal</strong><br><span class="muted">Pré-preenche evolução</span></button>
      <button class="card chip-button" type="button" data-template="sdr"><strong>Modelo respiratório</strong><br><span class="muted">SDR, CPAP e VNI</span></button>
      <button class="card chip-button" type="button" data-open-privacy><strong>Privacidade local</strong><br><span class="muted">Sem backend neste protótipo</span></button>
    </div>
  `;
}

function renderRns() {
  const rn = activeRn();
  return `
    <div class="section-head">
      <div><h2>Painel dos RNs</h2><p>Resumo clínico-operacional do plantão.</p></div>
      <button class="btn small secondary" type="button" data-rn-demo>+ RN</button>
    </div>
    <div class="grid two">
      ${state.rns.map(item => rnCard(item)).join('')}
    </div>
    <div class="section-head">
      <div><h2>Detalhe do leito ${rn.bed}</h2><p>${rn.name} · ${rn.ga} · ${rn.weight}</p></div>
      <span class="status ${statusClass(rn.status)}">${rn.status}</span>
    </div>
    <section class="grid two">
      <article class="card"><span class="muted">Respiração</span><h3>${rn.resp}</h3></article>
      <article class="card"><span class="muted">Nutrição</span><h3>${rn.diet}</h3></article>
      <article class="card"><span class="muted">Acesso</span><h3>${rn.device}</h3></article>
      <article class="card"><span class="muted">Terapia</span><h3>${rn.therapy}</h3></article>
    </section>
    <div class="section-head"><div><h2>Medicações e agenda</h2><p>Com dia do esquema e próximos horários.</p></div></div>
    <div class="grid two">
      <article class="card">${rn.meds.map(med => medHtml(med)).join('')}</article>
      <article class="card timeline">${rn.events.map((event, index) => eventHtml(rn.id, event, index)).join('')}</article>
    </div>
    <div class="section-head"><div><h2>Checklist do perfil</h2><p>${state.role}</p></div><button class="btn small secondary" type="button" data-toggle-role>Trocar perfil</button></div>
    <article class="form-panel">${checklistHtml()}</article>
  `;
}

function rnCard(rn) {
  return `
    <article class="rn-card">
      <div class="rn-top">
        <div><div class="rn-title">Leito ${rn.bed} · ${rn.name}</div><div class="rn-sub">${rn.ga} · ${rn.weight} · ${rn.day}</div></div>
        <span class="status ${statusClass(rn.status)}">${rn.status}</span>
      </div>
      <div class="chips">
        <span class="chip">Resp ${rn.resp}</span>
        <span class="chip">Dieta ${rn.diet}</span>
        <span class="chip">Acesso ${rn.device}</span>
      </div>
      <div class="inline-actions">
        <button class="btn small secondary" type="button" data-select-rn="${rn.id}">Abrir</button>
        <button class="btn small ghost" type="button" data-draft-rn="${rn.id}">Evolução</button>
      </div>
    </article>
  `;
}

function medHtml(med) {
  if (!med.total) return `<div class="card" style="box-shadow:none;margin-bottom:10px"><strong>${med.name}</strong><div class="muted">Próxima ${med.next}</div></div>`;
  const percent = Math.min(100, Math.round((med.current / med.total) * 100));
  return `
    <div class="card" style="box-shadow:none;margin-bottom:10px">
      <div class="rn-top"><strong>${med.name}</strong><span class="chip">D${med.current}/${med.total}</span></div>
      <div class="progress" aria-hidden="true" style="height:7px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden;margin:10px 0">
        <span style="display:block;height:100%;width:${percent}%;background:linear-gradient(135deg,var(--blue),var(--pink))"></span>
      </div>
      <div class="muted">Próxima administração: ${med.next}</div>
    </div>
  `;
}

function eventHtml(rnId, event, index) {
  return `
    <div class="event ${event[2] ? 'done' : ''}">
      <span class="event-time">${event[0]}</span>
      <div><strong>${event[1]}</strong><div class="muted">${event[2] ? 'Concluído' : 'Pendente'}</div></div>
      ${event[2] ? '' : `<button class="btn small ghost" type="button" data-complete="${rnId}:${index}">OK</button>`}
    </div>
  `;
}

function checklistHtml() {
  const nurse = ['Avaliação clínica dos RNs', 'Evolução de enfermagem', 'Prescrição de enfermagem', 'Supervisar cuidados', 'Conferir carrinho de emergência', 'Admissões, altas e transferências', 'Passagem SBAR'];
  const tech = ['Conferir identificação do RN', 'Verificar sinais vitais', 'Administrar medicações prescritas', 'Conferir dieta e aceitação', 'Higiene e conforto', 'Balanço hídrico', 'Comunicar alterações ao enfermeiro'];
  const list = state.role === 'Técnico de Enfermagem' ? tech : nurse;
  return list.map((item, index) => {
    const key = `${state.role}-${index}`;
    return `<label class="check-row" style="display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.08)"><input type="checkbox" data-check="${key}" ${state.checks[key] ? 'checked' : ''} style="width:19px;height:19px;accent-color:#ff82e3"><span>${item}</span></label>`;
  }).join('');
}

function renderEvolution() {
  const rn = activeRn();
  return `
    <div class="section-head">
      <div><h2>Evolução e prescrição</h2><p>Geração local, editável e revisável antes do prontuário.</p></div>
      <button class="btn small secondary" type="button" data-fill-rn="${rn.id}">Usar leito ${rn.bed}</button>
    </div>
    <section class="form-panel">
      <div class="form-title"><div><h3>Dados do RN</h3><p class="muted">Preencha somente dados avaliados.</p></div></div>
      <div class="field-grid">
        ${field('patient', 'Paciente / referência', rn.name)}
        ${field('bed', 'Leito', rn.bed)}
        ${field('unit', 'Unidade', 'UTIN')}
        ${field('time', 'Horário', new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date()), 'time')}
        ${field('diagnosis', 'Diagnóstico / motivo', 'Prematuridade', 'text', true)}
        ${selectField('template', 'Modelo', [['', 'Selecionar'], ['prematuridade', 'Prematuridade'], ['sdr', 'SDR'], ['sepse', 'Sepse neonatal'], ['ictericia', 'Icterícia']])}
      </div>
    </section>
    <section class="form-panel" style="margin-top:14px">
      <div class="form-title"><div><h3>Avaliação</h3><p class="muted">Sinais, suporte, dispositivos e observações.</p></div></div>
      <div class="field-grid">
        ${field('bp', 'PA', '')}
        ${field('hr', 'FC', '')}
        ${field('rr', 'FR', '')}
        ${field('spo2', 'SpO2', '')}
        ${field('temp', 'Temperatura', '')}
        ${field('pain', 'Dor', '')}
        ${field('resp', 'Ventilação', rn.resp)}
        ${field('diet', 'Dieta', rn.diet)}
        ${field('devices', 'Acessos/dispositivos', rn.device)}
        ${field('therapy', 'Terapia', rn.therapy)}
        ${textareaField('notes', 'Intercorrências / observações', 'Sem intercorrências no período. Segue sob cuidados da equipe.', true)}
        ${textareaField('customCare', 'Cuidados adicionais', '', true)}
      </div>
      <div class="row-actions">
        <button class="btn" type="button" data-generate>Gerar textos</button>
        <button class="btn secondary" type="button" data-calc-open>Calculadoras</button>
        <button class="btn ghost" type="button" data-clear-form>Limpar</button>
      </div>
    </section>
    <section class="grid two" style="margin-top:14px">
      <article class="form-panel">
        <div class="form-title"><h3>Evolução</h3><button class="btn small secondary" type="button" data-copy="evolution">Copiar</button></div>
        <div id="evolutionText" class="preview-text">${currentResult.evolution || 'Gere uma evolução para visualizar aqui.'}</div>
      </article>
      <article class="form-panel">
        <div class="form-title"><h3>Prescrição</h3><button class="btn small secondary" type="button" data-copy="prescription">Copiar</button></div>
        <div id="prescriptionText" class="preview-text">${currentResult.prescription || 'Gere uma prescrição para visualizar aqui.'}</div>
      </article>
    </section>
  `;
}

function field(id, label, value = '', type = 'text', full = false) {
  return `<label class="field ${full ? 'full' : ''}">${label}<input id="${id}" type="${type}" value="${escapeAttr(value)}" /></label>`;
}
function textareaField(id, label, value = '', full = false) {
  return `<label class="field ${full ? 'full' : ''}">${label}<textarea id="${id}">${escapeHtml(value)}</textarea></label>`;
}
function selectField(id, label, options) {
  return `<label class="field">${label}<select id="${id}">${options.map(([value, text]) => `<option value="${value}">${text}</option>`).join('')}</select></label>`;
}

function collectEvolutionForm() {
  const ids = ['patient', 'bed', 'unit', 'time', 'diagnosis', 'bp', 'hr', 'rr', 'spo2', 'temp', 'pain', 'resp', 'diet', 'devices', 'therapy', 'notes', 'customCare'];
  return Object.fromEntries(ids.map(id => [id, $(`#${id}`)?.value || '']));
}
function generateTexts() {
  const data = collectEvolutionForm();
  const vitals = [];
  if (clean(data.bp)) vitals.push(`PA ${clean(data.bp)}`);
  if (clean(data.hr)) vitals.push(`FC ${clean(data.hr)}`);
  if (clean(data.rr)) vitals.push(`FR ${clean(data.rr)}`);
  if (clean(data.spo2)) vitals.push(`SpO2 ${clean(data.spo2)}`);
  if (clean(data.temp)) vitals.push(`T ${clean(data.temp)}`);
  if (clean(data.pain)) vitals.push(`dor ${clean(data.pain)}`);
  const evolution = [
    `${clean(data.time) || 'Plantão'} ${clean(data.patient) || 'RN'} internado em ${clean(data.unit) || 'unidade neonatal'}${clean(data.bed) ? `, leito ${clean(data.bed)}` : ''}.`,
    clean(data.diagnosis) ? `Diagnóstico/motivo informado: ${sentence(data.diagnosis)}` : '',
    clean(data.resp) ? `Mantém suporte respiratório: ${sentence(data.resp)}` : '',
    clean(data.diet) ? `Dieta: ${sentence(data.diet)}` : '',
    clean(data.devices) ? `Dispositivos/acessos: ${sentence(data.devices)}` : '',
    clean(data.therapy) ? `Terapia atual: ${sentence(data.therapy)}` : '',
    vitals.length ? `SSVV: ${vitals.join('; ')}.` : '',
    clean(data.notes) ? sentence(data.notes) : '',
    'Segue sob cuidados da equipe.'
  ].filter(Boolean).join(' ');

  const items = [
    'Manter precaução padrão.',
    'Aferir SSVV e comunicar alterações.',
    'Observar padrão respiratório e sinais de desconforto.',
    'Avaliar aceitação da dieta, resíduo quando indicado e eliminações.',
    'Avaliar integridade de pele, fixações e dispositivos.',
    'Manter RN aquecido e reduzir manipulações desnecessárias.',
    'Registrar intercorrências e resposta aos cuidados.'
  ];
  if (/CPAP|VNI|ventila|oxig/i.test(data.resp)) items.push('Manter cuidados com suporte respiratório conforme prescrição e protocolo.');
  if (/PICC|CVC|AVP|cateter/i.test(data.devices)) items.push('Avaliar acessos venosos quanto a permeabilidade, fixação e sinais de complicação.');
  if (/foto/i.test(data.therapy)) items.push('Manter cuidados com fototerapia conforme prescrição e protocolo institucional.');
  clean(data.customCare).split('\n').map(clean).filter(Boolean).forEach(item => items.push(sentence(item)));
  currentResult = { evolution, prescription: items.map((item, index) => `${index + 1}. ${item}`).join('\n') };
  $('#evolutionText').textContent = currentResult.evolution;
  $('#prescriptionText').textContent = currentResult.prescription;
  toast('Textos gerados');
}

function applyTemplate(key) {
  routeTo('evolution');
  setTimeout(() => {
    const templates = {
      prematuridade: ['Prematuridade', 'Manter vigilância de padrão respiratório, termorregulação, aceitação alimentar, eliminações e sinais de instabilidade.'],
      sdr: ['Síndrome do desconforto respiratório', 'Manter observação de esforço respiratório, saturação, suporte ventilatório em uso e resposta aos cuidados.'],
      sepse: ['Sepse neonatal', 'Manter vigilância de temperatura, perfusão, padrão respiratório, aceitação alimentar, diurese e intercorrências no período.'],
      ictericia: ['Icterícia neonatal', 'Manter cuidados relacionados à fototerapia quando prescrita, proteção ocular conforme protocolo, hidratação/aceitação alimentar e eliminações.']
    };
    const tpl = templates[key];
    if (!tpl) return;
    $('#diagnosis').value = tpl[0];
    $('#notes').value = tpl[1];
    $('#template').value = key;
    toast('Modelo aplicado');
  }, 0);
}

function renderManual() {
  const filtered = manual.cards
    .map((card, index) => ({ card, index }))
    .filter(({ card, index }) => {
      const sectionMatch = manualSection === 'todos' || manualSection === 'favoritos' || card[0] === manualSection;
      const favMatch = manualSection !== 'favoritos' || favs().includes(index);
      const queryMatch = !manualQuery || card.join(' ').toLowerCase().includes(manualQuery);
      return sectionMatch && favMatch && queryMatch;
    });
  const favoriteIds = favs();
  return `
    <div class="section-head">
      <div><h2>Manual de bolso</h2><p>Busca rápida, favoritos e fluxogramas de apoio.</p></div>
      <button class="btn small secondary" type="button" data-show-flows>Fluxos</button>
    </div>
    <div class="search-wrap">
      <input id="manualSearch" placeholder="Pesquisar: PICC, sepse, CPAP..." value="${escapeAttr(manualQuery)}" />
      <button class="btn secondary" type="button" data-clear-search>×</button>
    </div>
    <section class="manual-layout">
      <aside class="form-panel section-list">
        <button class="manual-section ${manualSection === 'todos' ? 'active' : ''}" type="button" data-manual-section="todos"><strong>Todos</strong><span>${manual.cards.length}</span></button>
        <button class="manual-section ${manualSection === 'favoritos' ? 'active' : ''}" type="button" data-manual-section="favoritos"><strong>Favoritos</strong><span>${favoriteIds.length}</span></button>
        ${manual.sections.map(section => {
          const count = manual.cards.filter(card => card[0] === section[0]).length;
          return `<button class="manual-section ${manualSection === section[0] ? 'active' : ''}" type="button" data-manual-section="${section[0]}"><strong>${section[1]}</strong><span>${count}</span></button>`;
        }).join('')}
      </aside>
      <div class="grid">
        ${filtered.map(({ card, index }) => manualCard(card, index, favoriteIds.includes(index))).join('') || '<article class="card muted">Nenhum resultado encontrado.</article>'}
      </div>
    </section>
  `;
}

function manualCard(card, index, isFav) {
  const section = manual.sections.find(item => item[0] === card[0]) || manual.sections[0];
  return `
    <article class="manual-card" style="--section-color:${section[2]}">
      <div class="rn-top">
        <div><span class="chip">${section[1]}</span><h3>${card[1]}</h3></div>
        <button class="icon-button" type="button" data-fav="${index}" aria-label="Favoritar">${isFav ? '★' : '☆'}</button>
      </div>
      <p>${card[2]}</p>
      ${card[3] ? `<div class="alert">${card[3]}</div>` : ''}
      ${card[4] ? `<div class="tip">${card[4]}</div>` : ''}
    </article>
  `;
}

function renderSchedule() {
  const hours = state.extras.reduce((sum, extra) => sum + Number(extra.hours || 0), 0);
  return `
    <div class="section-head">
      <div><h2>Escala e extras</h2><p>Agosto de 2026 · protótipo local.</p></div>
      <button class="btn small secondary" type="button" data-add-extra>+ Extra</button>
    </div>
    <section class="hero" style="grid-template-columns:1fr">
      <div>
        <span class="eyebrow"><span class="pulse-dot"></span> Próximo plantão</span>
        <h1 style="font-size:clamp(30px,5vw,44px)">Hoje · 19h às 07h</h1>
        <p>UTI Neonatal · ${hours} horas extras registradas neste mês.</p>
        <div class="hero-actions">
          <button class="btn secondary" type="button" data-import-scale>Importar foto da escala</button>
          <button class="btn ghost" type="button" data-open-notes>Notas da unidade</button>
        </div>
      </div>
    </section>
    <div class="section-head"><div><h2>Calendário</h2><p>Marcação visual de plantões e extras.</p></div></div>
    <article class="form-panel"><div class="calendar">${calendarHtml()}</div></article>
    <div class="section-head"><div><h2>Plantões extras</h2><p>Registros salvos neste navegador.</p></div></div>
    <div class="grid two">
      ${state.extras.map((extra, index) => `
        <article class="card">
          <strong>${formatDate(extra.date)} · ${extra.start}-${extra.end}</strong>
          <div class="muted">${extra.sector} · ${extra.hours}h</div>
          <button class="btn small ghost" type="button" data-remove-extra="${index}" style="margin-top:12px">Excluir</button>
        </article>
      `).join('') || '<article class="card muted">Nenhuma extra registrada.</article>'}
    </div>
  `;
}

function calendarHtml() {
  const work = [1, 4, 6, 8, 10, 12, 14, 18, 20, 22, 24, 26, 28, 30];
  const extras = state.extras.map(extra => Number(extra.date.split('-')[2]));
  let html = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'].map(day => `<div class="dow">${day}</div>`).join('');
  for (let i = 0; i < 6; i += 1) html += '<div></div>';
  for (let day = 1; day <= 31; day += 1) {
    html += `<div class="day ${extras.includes(day) ? 'extra' : work.includes(day) ? 'work' : ''}"><span>${day}</span></div>`;
  }
  return html;
}

function showFlows() {
  openSheet('Fluxogramas', `
    <div class="grid">
      ${manual.flows.map(flow => `
        <article class="flow-card">
          <h3>${flow[0]}</h3>
          ${flow[1].map((step, index) => `<div class="flow-step"><span>${index + 1}</span><div>${step}</div></div>`).join('')}
        </article>
      `).join('')}
    </div>
  `);
}

function openNotes() {
  const notes = localStorage.getItem(NOTES_KEY) || '';
  openSheet('Notas locais', `
    <label class="field">Anotações da unidade<textarea id="notesArea" rows="10" placeholder="Ramais, rotinas, lembretes do POP...">${escapeHtml(notes)}</textarea></label>
    <div class="row-actions" style="margin-top:12px">
      <button class="btn" type="button" data-save-notes>Salvar notas</button>
      <button class="btn secondary" type="button" data-clear-notes>Limpar</button>
    </div>
  `);
}

function openPrivacy() {
  openSheet('Privacidade e segurança', `
    <div class="notes-box">Este protótipo não possui backend. Dados de RNs demonstrativos, checklist, escala, favoritos e notas ficam no localStorage deste navegador. Para uso real, seriam necessários LGPD, autenticação, auditoria, governança clínica, validação institucional e integrações seguras.</div>
  `);
}

function openCalculators() {
  openSheet('Calculadoras neonatais', `
    <div class="field-grid">
      ${field('calcWeight', 'Peso (kg)', '1,540')}
      ${field('feedMl', 'Dieta por oferta (ml)', '24')}
      ${field('feedsDay', 'Ofertas/dia', '8')}
      ${field('intakeMl', 'Entradas 24h (ml)', '')}
      ${field('outputMl', 'Saídas 24h (ml)', '')}
      ${field('doseMgKg', 'Dose prescrita (mg/kg)', '')}
      ${field('dripVolume', 'Volume (ml)', '')}
      ${field('dripHours', 'Tempo (h)', '')}
      ${field('dropFactor', 'Fator gotas', '20')}
    </div>
    <div class="row-actions" style="margin-top:12px"><button class="btn" type="button" data-run-calc>Calcular</button></div>
    <div id="calcResults" class="calc-results" style="margin-top:12px">Preencha os dados para calcular.</div>
  `);
}

function runCalculators() {
  const number = id => Number(String($(`#${id}`)?.value || '').replace(',', '.'));
  const results = [];
  const weight = number('calcWeight');
  const feedMl = number('feedMl');
  const feedsDay = number('feedsDay');
  const intake = number('intakeMl');
  const output = number('outputMl');
  const dose = number('doseMgKg');
  const volume = number('dripVolume');
  const hours = number('dripHours');
  const factor = number('dropFactor');
  if (weight && feedMl && feedsDay) results.push(`Dieta: ${Math.round((feedMl * feedsDay / weight) * 10) / 10} ml/kg/dia`);
  if (!Number.isNaN(intake) && !Number.isNaN(output) && ($('#intakeMl').value || $('#outputMl').value)) results.push(`Balanço hídrico: ${Math.round((intake - output) * 10) / 10} ml`);
  if (weight && dose) results.push(`Dose total prescrita: ${Math.round(weight * dose * 100) / 100} mg`);
  if (volume && hours && factor) results.push(`Gotejamento: ${Math.round((volume * factor) / (hours * 60))} gotas/min`);
  $('#calcResults').textContent = results.length ? results.join('\n') : 'Preencha os dados para calcular.';
}

function addExtraSheet() {
  openSheet('Registrar extra', `
    <div class="field-grid">
      ${field('extraDate', 'Data', '2026-08-17', 'date')}
      ${field('extraHours', 'Horas', '12', 'number')}
      ${field('extraStart', 'Início', '19:00', 'time')}
      ${field('extraEnd', 'Fim', '07:00', 'time')}
      ${field('extraSector', 'Setor', 'UTI Neonatal', 'text', true)}
    </div>
    <button class="btn" type="button" data-save-extra style="margin-top:12px">Salvar extra</button>
  `);
}

function importScaleSheet() {
  openSheet('Importar foto da escala', `
    <div class="notes-box">Neste MVP a foto pode ser anexada para conferência visual. O reconhecimento automático com OCR/IA fica preparado como próximo módulo.</div>
    <label class="field" style="margin-top:12px">Foto da escala<input id="scaleFile" type="file" accept="image/*" /></label>
    <div id="scalePreview"></div>
  `);
}

function openSheet(title, body) {
  $('#sheetTitle').textContent = title;
  $('#sheetBody').innerHTML = body;
  $('#sheet').hidden = false;
}
function closeSheet() { $('#sheet').hidden = true; }

function copyText(kind) {
  const text = kind === 'evolution' ? currentResult.evolution : currentResult.prescription;
  if (!text) return toast('Gere o texto primeiro');
  navigator.clipboard?.writeText(text).then(() => toast('Texto copiado')).catch(() => toast('Não foi possível copiar automaticamente'));
}

function escapeHtml(value) {
  return String(value || '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}
function escapeAttr(value) { return escapeHtml(value).replace(/`/g, '&#96;'); }
function formatDate(value) {
  const [year, month, day] = String(value).split('-');
  return day ? `${day}/${month}/${year}` : value;
}

function bindView() {
  $$('#app [data-route]').forEach(btn => btn.addEventListener('click', () => routeTo(btn.dataset.route)));
  $$('[data-template]').forEach(btn => btn.addEventListener('click', () => applyTemplate(btn.dataset.template)));
  $$('[data-select-rn]').forEach(btn => btn.addEventListener('click', () => { state.activeRn = Number(btn.dataset.selectRn); saveState(); render(); }));
  $$('[data-draft-rn]').forEach(btn => btn.addEventListener('click', () => { state.activeRn = Number(btn.dataset.draftRn); saveState(); routeTo('evolution'); }));
  $('[data-fill-rn]')?.addEventListener('click', () => toast('Dados do RN ativo já estão preenchidos'));
  $$('[data-complete]').forEach(btn => btn.addEventListener('click', () => {
    const [rnId, index] = btn.dataset.complete.split(':').map(Number);
    const rn = state.rns.find(item => item.id === rnId);
    if (rn) rn.events[index][2] = true;
    saveState();
    render();
    toast('Atividade concluída');
  }));
  $$('[data-check]').forEach(input => input.addEventListener('change', () => { state.checks[input.dataset.check] = input.checked; saveState(); }));
  $('[data-toggle-role]')?.addEventListener('click', () => { state.role = state.role === 'Enfermeiro' ? 'Técnico de Enfermagem' : 'Enfermeiro'; saveState(); render(); toast('Perfil alterado'); });
  $('[data-generate]')?.addEventListener('click', generateTexts);
  $$('[data-copy]').forEach(btn => btn.addEventListener('click', () => copyText(btn.dataset.copy)));
  $('[data-clear-form]')?.addEventListener('click', () => { currentResult = { evolution: '', prescription: '' }; render(); });
  $('[data-calc-open]')?.addEventListener('click', openCalculators);
  $('[data-show-flows]')?.addEventListener('click', showFlows);
  $('[data-open-notes]')?.addEventListener('click', openNotes);
  $('[data-open-privacy]')?.addEventListener('click', openPrivacy);
  $('[data-rn-demo]')?.addEventListener('click', () => toast('Cadastro completo de RN entra no próximo módulo'));
  $('[data-add-extra]')?.addEventListener('click', addExtraSheet);
  $('[data-import-scale]')?.addEventListener('click', importScaleSheet);
  $$('[data-remove-extra]').forEach(btn => btn.addEventListener('click', () => { state.extras.splice(Number(btn.dataset.removeExtra), 1); saveState(); render(); toast('Extra removida'); }));
  $$('[data-manual-section]').forEach(btn => btn.addEventListener('click', () => { manualSection = btn.dataset.manualSection; render(); }));
  $('[data-clear-search]')?.addEventListener('click', () => { manualQuery = ''; render(); });
  $('#manualSearch')?.addEventListener('input', event => { manualQuery = event.target.value.trim().toLowerCase(); render(); });
  $$('[data-fav]').forEach(btn => btn.addEventListener('click', () => {
    const id = Number(btn.dataset.fav);
    const items = favs();
    saveFavs(items.includes(id) ? items.filter(item => item !== id) : [...items, id]);
    render();
    toast(items.includes(id) ? 'Removido dos favoritos' : 'Adicionado aos favoritos');
  }));
}

document.addEventListener('click', event => {
  const target = event.target;
  if (target.matches('[data-save-notes]')) {
    localStorage.setItem(NOTES_KEY, $('#notesArea').value);
    toast('Notas salvas');
    closeSheet();
  }
  if (target.matches('[data-clear-notes]')) {
    $('#notesArea').value = '';
  }
  if (target.matches('[data-run-calc]')) runCalculators();
  if (target.matches('[data-save-extra]')) {
    const extra = {
      date: $('#extraDate').value,
      start: $('#extraStart').value,
      end: $('#extraEnd').value,
      hours: Number($('#extraHours').value || 0),
      sector: $('#extraSector').value || 'UTI Neonatal'
    };
    if (!extra.date || !extra.hours) return toast('Informe data e horas');
    state.extras.push(extra);
    saveState();
    closeSheet();
    render();
    toast('Extra registrada');
  }
});

document.addEventListener('change', event => {
  if (event.target.id === 'scaleFile') {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    $('#scalePreview').innerHTML = `<img src="${url}" alt="Prévia da escala" style="width:100%;border-radius:18px;margin-top:12px;border:1px solid rgba(255,255,255,.16)">`;
  }
  if (event.target.id === 'template' && event.target.value) {
    const key = event.target.value;
    const notes = {
      prematuridade: 'Manter vigilância de padrão respiratório, termorregulação, aceitação alimentar, eliminações e sinais de instabilidade.',
      sdr: 'Manter observação de esforço respiratório, saturação, suporte ventilatório em uso e resposta aos cuidados.',
      sepse: 'Manter vigilância de temperatura, perfusão, padrão respiratório, aceitação alimentar, diurese e intercorrências no período.',
      ictericia: 'Manter cuidados relacionados à fototerapia quando prescrita, proteção ocular conforme protocolo, hidratação/aceitação alimentar e eliminações.'
    };
    $('#notes').value = notes[key] || $('#notes').value;
  }
});

$('#closeSheet').addEventListener('click', closeSheet);
$('#sheet').addEventListener('click', event => { if (event.target.id === 'sheet') closeSheet(); });
$('#privacyBtn').addEventListener('click', openPrivacy);
$$('.nav-item, .brand-button').forEach(btn => btn.addEventListener('click', () => routeTo(btn.dataset.route)));

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  deferredPrompt = event;
  $('#installBtn').classList.remove('hidden');
});
$('#installBtn').addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  $('#installBtn').classList.add('hidden');
});

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

render();
