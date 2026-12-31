{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gh = 'https://github.com/leonardo-righeto/';
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  /* progress bar + active nav */
  const prog = $('prog');
  const navLinks = [...document.querySelectorAll('nav ul a[href^="#"]:not(.btn)')];
  const onScroll = () => {
    const h = document.documentElement;
    prog.style.width = (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight) * 100) + '%';
    let cur = '';
    for (const a of navLinks) { const s = document.querySelector(a.getAttribute('href')); if (s && s.getBoundingClientRect().top < 120) cur = a.getAttribute('href'); }
    navLinks.forEach(a => a.classList.toggle('cur', a.getAttribute('href') === cur));
  };
  addEventListener('scroll', onScroll, {passive: true}); onScroll();

  /* typed role */
  const roles = ['Back-End Java', 'Spring Boot', 'de APIs REST', 'de Microsserviços'];
  if (!calm) {
    const el = $('typed'); let r = 0;
    (async () => {
      while (true) {
        await sleep(2300);
        const w = el.textContent;
        for (let i = w.length; i >= 0; i--) { el.textContent = w.slice(0, i); await sleep(32); }
        r = (r + 1) % roles.length;
        for (let i = 1; i <= roles[r].length; i++) { el.textContent = roles[r].slice(0, i); await sleep(58); }
      }
    })();
  }

  /* ---------- diagram + terminal ---------- */
  const svc = {
    cliente: {n:'Cliente', d:'Quem usa o sistema: um front-end, o Postman ou o Swagger UI do BFF. Fala só com o BFF e manda o token JWT no header Authorization.', t:['REST','JSON','Bearer token']},
    bff: {n:'BFF Agendador de Tarefas', p:':8083', r:'bff-agendador-tarefas', d:'Porta de entrada única. Repassa as chamadas aos serviços com OpenFeign, traduz os erros deles com um ErrorDecoder e roda a cada 5 minutos o agendamento que dispara os lembretes.', t:['OpenFeign','@Scheduled','Swagger','Maven','Docker Compose']},
    usuario: {n:'Usuário', p:':8080', r:'usuario', d:'Cadastro de usuários, endereços e telefones. Faz o login com Spring Security, guarda as senhas com BCrypt e emite o token JWT usado em todo o sistema.', t:['Spring Security','JWT','BCrypt','JPA','PostgreSQL']},
    tarefas: {n:'Agendador de Tarefas', p:':8081', r:'agendador-tarefas', d:'CRUD de tarefas no MongoDB, com status de notificação. Valida o token consultando o serviço de Usuário via OpenFeign e converte os dados com MapStruct.', t:['MongoDB','OpenFeign','MapStruct','JWT']},
    notificacao: {n:'Notificação', p:':8082', r:'notificacao', d:'Recebe uma tarefa, monta um e-mail em HTML com Thymeleaf e envia por SMTP. As credenciais ficam fora do código, em variáveis de ambiente.', t:['Spring Mail','Thymeleaf','SMTP']},
    postgres: {n:'PostgreSQL', d:'Banco relacional do serviço de Usuário. Guarda usuários, endereços e telefones em relacionamentos um-para-muitos com JPA.', t:['SQL','JPA / Hibernate']},
    mongo: {n:'MongoDB', d:'Banco NoSQL do serviço de Tarefas. As buscas por período usam query methods do Spring Data.', t:['NoSQL','Spring Data MongoDB']},
    smtp: {n:'Caixa de entrada', d:'Onde o lembrete chega: um e-mail com o nome da tarefa, o horário e a descrição.', t:['E-mail HTML']}
  };
  const out = $('out'), ptitle = $('ptitle');
  const nodes = [...document.querySelectorAll('#diagram .node')];
  const node = id => nodes.find(n => n.dataset.id === id);
  let running = false;
  const log = html => { out.insertAdjacentHTML('beforeend', `<span class="ln">${html}</span>`); out.scrollTop = out.scrollHeight; };

  function show(id) {
    if (running) return;
    const s = svc[id]; if (!s) return;
    nodes.forEach(n => n.classList.toggle('on', n.dataset.id === id));
    ptitle.textContent = s.r || s.n;
    out.innerHTML = `<h3>${esc(s.n)}${s.p ? `<em>${esc(s.p)}</em>` : ''}</h3><p>${esc(s.d)}</p><ul class="tags">${s.t.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${s.r ? `<a class="goto" href="${gh}${s.r}" target="_blank" rel="noopener">Ver repositório →</a>` : ''}`;
    out.scrollTop = 0;
  }
  nodes.forEach(n => {
    n.addEventListener('click', () => show(n.dataset.id));
    n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(n.dataset.id); } });
  });

  const pkt = $('pkt');
  function travel(edge, back) {
    const p = $('e-' + edge); p.classList.add('live');
    if (calm) return sleep(220).then(() => p.classList.remove('live'));
    const L = p.getTotalLength(), dur = Math.max(360, L * 3), t0 = performance.now();
    return new Promise(res => {
      const step = now => {
        let k = Math.min(1, (now - t0) / dur); k = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
        const pt = p.getPointAtLength((back ? 1 - k : k) * L);
        pkt.setAttribute('cx', pt.x); pkt.setAttribute('cy', pt.y);
        if (k < 1) requestAnimationFrame(step); else { p.classList.remove('live'); res(); }
      };
      requestAnimationFrame(step);
    });
  }
  const req = (m, path, who) => `<span class="m ${m}">${m}</span> ${esc(path)} <span class="dim">→ ${esc(who)}</span>`;
  const T = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJtYXJpYUBlbWFpbC5jb20ifQ…';
  const sims = {
    login: {title:'POST /usuarios/login', steps:[
      ['cb',0,'bff', req('POST','/usuarios/login','BFF :8083')],
      ['bu',0,'usuario', req('POST','/usuarios/login','Usuário :8080')+' <span class="dim">(OpenFeign)</span>'],
      ['up',0,'postgres', '<span class="kw">SELECT</span> * <span class="kw">FROM</span> usuarios <span class="kw">WHERE</span> email = ?'],
      ['up',1,'usuario', '<span class="ok">✔ BCrypt confere a senha</span>'],
      ['bu',1,'bff', '<span class="ok">200</span> Bearer '+T],
      ['cb',1,'cliente', '<span class="or">Token JWT válido por 1 hora</span>']
    ]},
    tarefa: {title:'POST /tarefas', steps:[
      ['cb',0,'bff', req('POST','/tarefas','BFF :8083')+' <span class="dim">Authorization: Bearer …</span>'],
      ['bt',0,'tarefas', req('POST','/tarefas','Tarefas :8081')],
      ['tu',0,'usuario', req('GET','/usuarios?email=maria@email.com','Usuário')+' <span class="dim">valida o token</span>'],
      ['tu',1,'tarefas', '<span class="ok">✔ token válido · dono: maria@email.com</span>'],
      ['tm',0,'mongo', 'db.tarefa.insertOne({ nomeTarefa: <span class="ok">"Reunião com o time"</span>, status: <span class="ok">"PENDENTE"</span> })'],
      ['tm',1,'tarefas', '<span class="ok">✔ documento salvo</span>'],
      ['bt',1,'bff', '<span class="ok">200</span> { "statusNotificacaoEnum": <span class="ok">"PENDENTE"</span>, … }'],
      ['cb',1,'cliente', '<span class="or">Tarefa criada para 15-01-2027 14:30</span>']
    ]},
    cron: {title:'@Scheduled · 0 0/5 * * * ?', start:'bff', steps:[
      [null,0,'bff', '<span class="or">⏰ CronService acordou: buscando tarefas da próxima hora</span>'],
      ['bu',0,'usuario', req('POST','/usuarios/login','Usuário')+' <span class="dim">usuário técnico</span>'],
      ['bu',1,'bff', '<span class="ok">200</span> Bearer '+T],
      ['bt',0,'tarefas', req('GET','/tarefas/eventos?dataInicial=…&dataFinal=…','Tarefas')],
      ['tm',0,'mongo', 'find({ dataEvento: { $gte, $lte }, status: <span class="ok">"PENDENTE"</span> })'],
      ['tm',1,'tarefas', '<span class="ok">✔ 1 tarefa encontrada</span>'],
      ['bt',1,'bff', '<span class="ok">200</span> [ { "nomeTarefa": <span class="ok">"Reunião com o time"</span>, … } ]'],
      ['bn',0,'notificacao', req('POST','/email','Notificação :8082')],
      ['nm',0,'smtp', '<span class="ok">✉ e-mail enviado para maria@email.com</span>'],
      ['bn',1,'bff', '<span class="ok">200 OK</span>'],
      ['bt',0,'tarefas', req('PATCH','/tarefas?status=NOTIFICADO&id=…','Tarefas')],
      ['bt',1,'bff', '<span class="ok">✔ status = NOTIFICADO · lembrete não sai de novo</span>']
    ]}
  };
  const simBtns = [...document.querySelectorAll('.sim')];
  async function run(name, keep) {
    if (running) return;
    running = true;
    const s = sims[name];
    simBtns.forEach(b => { b.disabled = true; b.setAttribute('aria-pressed', b.dataset.sim === name); });
    nodes.forEach(n => n.classList.remove('on', 'hot'));
    if (!keep) out.innerHTML = '';
    ptitle.textContent = s.title;
    node(s.start || 'cliente').classList.add('hot');
    for (const [edge, back, to, line] of s.steps) {
      if (edge) await travel(edge, back);
      nodes.forEach(n => n.classList.toggle('hot', n.dataset.id === to));
      log(line);
      await sleep(calm ? 110 : 240);
    }
    pkt.setAttribute('cx', -20); pkt.setAttribute('cy', -20);
    log('<span class="dim">— fim da simulação —</span>');
    simBtns.forEach(b => { b.disabled = false; });
    running = false;
  }
  simBtns.forEach(b => b.addEventListener('click', () => run(b.dataset.sim)));

  /* command line */
  const cmds = {
    help: () => ['<span class="or">comandos disponíveis:</span>',
      '  <span class="kw">sobre</span>      quem sou eu', '  <span class="kw">stack</span>      tecnologias que uso', '  <span class="kw">projetos</span>   meus repositórios',
      '  <span class="kw">login</span>      simula o login com JWT', '  <span class="kw">tarefa</span>     simula a criação de uma tarefa', '  <span class="kw">lembretes</span>  simula o envio dos lembretes',
      '  <span class="kw">contato</span>    como falar comigo', '  <span class="kw">clear</span>      limpa o terminal'],
    sobre: () => ['Leonardo Righeto · Lençóis Paulista, SP', 'Mudei de carreira aos 30 e escolhi Java para criar aplicações e APIs.', 'Estudo Análise e Desenvolvimento de Sistemas e hoje construo microsserviços e APIs REST.', '<span class="or">→ em busca da primeira vaga como dev back-end Java</span>'],
    stack: () => ['<span class="kw">linguagem</span>   Java 21', '<span class="kw">framework</span>   Spring Boot 4 · Spring Security · Spring Data · OpenFeign', '<span class="kw">bancos</span>      PostgreSQL · MongoDB', '<span class="kw">infra</span>       Docker · Docker Compose · GitHub Actions', '<span class="kw">build</span>       Gradle · Maven'],
    projetos: () => repos.map(([n,p]) => `<span class="dim">${p}</span>  <a href="${gh}${n}" target="_blank" rel="noopener">${n}</a>`),
    contato: () => ['<span class="kw">linkedin</span>   <a href="https://www.linkedin.com/in/leonardo-righeto/" target="_blank" rel="noopener">linkedin.com/in/leonardo-righeto</a>', '<span class="kw">e-mail</span>     leonardo.righeto@outlook.com.br', '<span class="kw">github</span>     <a href="https://github.com/leonardo-righeto" target="_blank" rel="noopener">github.com/leonardo-righeto</a>', '<span class="kw">instagram</span>  <a href="https://www.instagram.com/leorigheto.dev/" target="_blank" rel="noopener">@leorigheto.dev</a>'],
    whoami: () => ['visitante <span class="dim">(talvez o meu próximo recrutador?)</span>']
  };
  const alias = {ajuda:'help', '?':'help', lembrete:'lembretes', cron:'lembretes', projects:'projetos', contact:'contato', about:'sobre', limpar:'clear', cls:'clear'};
  const hist = []; let hi = 0;
  function exec(raw) {
    const c0 = raw.trim().toLowerCase(); if (!c0) return;
    hist.push(c0); hi = hist.length;
    const c = alias[c0] || c0;
    if (running) { log(`<span class="or">$</span> ${esc(c0)}`); log('<span class="dim">aguarde a simulação terminar…</span>'); return; }
    if (c === 'clear') { out.innerHTML = ''; nodes.forEach(n => n.classList.remove('on','hot')); ptitle.textContent = 'leorigheto.dev — terminal'; return; }
    if (!out.querySelector('.ln') || out.querySelector('h3')) out.innerHTML = '';
    nodes.forEach(n => n.classList.remove('on'));
    ptitle.textContent = 'leorigheto.dev — terminal';
    log(`<span class="or">$</span> ${esc(c0)}`);
    const sim = {login:'login', tarefa:'tarefa', lembretes:'cron'}[c];
    if (sim) { run(sim, true); return; }
    if (cmds[c]) cmds[c]().forEach(log);
    else if (c === 'sudo contratar' || c === 'contratar') { log('<span class="ok">✔ ótima decisão!</span> me chama no LinkedIn ou por e-mail ↓'); setTimeout(() => $('contato').scrollIntoView({behavior: calm ? 'auto' : 'smooth'}), 700); }
    else log(`<span class="err">comando não encontrado: ${esc(c0)}</span> <span class="dim">· digite help</span>`);
  }
  const cmd = $('cmd');
  $('cmdf').addEventListener('submit', e => { e.preventDefault(); exec(cmd.value); cmd.value = ''; });
  cmd.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && hist.length) { e.preventDefault(); hi = Math.max(0, hi - 1); cmd.value = hist[hi]; }
    if (e.key === 'ArrowDown' && hist.length) { e.preventDefault(); hi = Math.min(hist.length, hi + 1); cmd.value = hist[hi] || ''; }
    if (e.key === 'Tab' && cmd.value) { const m = Object.keys(cmds).concat(['login','tarefa','lembretes','clear']).find(k => k.startsWith(cmd.value.toLowerCase())); if (m) { e.preventDefault(); cmd.value = m; } }
  });
  $('hints').innerHTML = ['help','sobre','stack','projetos','lembretes'].map(h => `<button type="button" data-c="${h}">${h}</button>`).join('');
  $('hints').addEventListener('click', e => { const b = e.target.closest('button'); if (b) exec(b.dataset.c); });
  out.innerHTML = '<span class="ln"><span class="or">$</span> bem-vindo ao leorigheto.dev</span><span class="ln dim">digite <span class="kw">help</span>, escolha uma simulação acima ou toque em um serviço do diagrama</span>';

  /* facts count-up */
  if (!calm && 'IntersectionObserver' in window) {
    const fo = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; fo.unobserve(e.target);
      const el = e.target, n = +el.dataset.n, suf = el.dataset.s || '', t0 = performance.now();
      const tick = now => { const k = Math.min(1, (now - t0) / 900); el.textContent = Math.round(n * k) + suf; if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }), {threshold: .6});
    document.querySelectorAll('.facts b').forEach(f => fo.observe(f));
  }

  /* accordion steps */
  const steps = [...document.querySelectorAll('#steps li')];
  steps.forEach(li => {
    const open = () => steps.forEach(x => x.classList.toggle('open', x === li));
    li.addEventListener('click', open);
    li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });

  /* code walkthrough */
  const code = [
    ['<span class="a">@Scheduled</span>(cron = <span class="s2">"${cron.horario}"</span>)', 1],
    ['<span class="k">public void</span> buscaTarefasProximaHora() {', 1],
    ['    String token = login(converterParaRequestDTO());', 2],
    ['    LocalDateTime agora = LocalDateTime.now();', 3],
    ['', 0],
    ['    List&lt;TarefasDTOResponse&gt; tarefas = tarefasService', 3],
    ['        .buscaTarefasPorPeriodo(agora, agora.plusHours(<span class="s2">1</span>), token);', 3],
    ['', 0],
    ['    tarefas.forEach(tarefa -&gt; {', 4],
    ['        emailService.enviaEmail(tarefa);', 4],
    ['        tarefasService.alteraStatus(', 5],
    ['            StatusNotificacaoEnum.NOTIFICADO, tarefa.getId(), token);', 5],
    ['    });', 0],
    ['}', 0]
  ];
  $('code').innerHTML = code.map(([l,s]) => `<span class="ln" data-s="${s}">${l || ' '}</span>`).join('');
  const legend = ['O agendamento acorda a cada 5 minutos','Login técnico para obter o token','Busca as tarefas da próxima hora','Envia um e-mail para cada tarefa','Marca como NOTIFICADO'];
  $('legend').innerHTML = legend.map((t,i) => `<button type="button" data-s="${i+1}" aria-pressed="${i === 0}"><b>${i+1}</b><span>${t}</span></button>`).join('');
  const lit = s => {
    document.querySelectorAll('#code .ln').forEach(l => l.classList.toggle('lit', l.dataset.s === String(s)));
    document.querySelectorAll('#legend button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === String(s)));
  };
  $('legend').addEventListener('click', e => { const b = e.target.closest('button'); if (b) lit(b.dataset.s); });
  lit(1);

  /* repos */
  const repos = [
    ['bff-agendador-tarefas', ':8083', 'BFF com OpenFeign, Swagger e o agendamento que dispara os lembretes.'],
    ['usuario', ':8080', 'Usuários, endereços e telefones, com Spring Security, JWT e PostgreSQL.'],
    ['agendador-tarefas', ':8081', 'CRUD de tarefas no MongoDB, com MapStruct e validação de token entre serviços.'],
    ['notificacao', ':8082', 'Envio de e-mails em HTML com Thymeleaf e Spring Mail.']
  ];
  $('repos').innerHTML = repos.map(([n,p,d]) => `<a class="repo" href="${gh}${n}" target="_blank" rel="noopener"><span class="port">${p}</span><h3>${n}</h3><p>${d}</p><span class="go">Ver no GitHub →</span></a>`).join('');
  document.querySelectorAll('.repo').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect(); c.style.setProperty('--x', (e.clientX - r.left) + 'px'); c.style.setProperty('--y', (e.clientY - r.top) + 'px');
  }));

  /* API explorer */
  const tk = 'Authorization: Bearer eyJhbGciOiJIUzI1NiJ9…';
  const api = {
    'BFF': [
      ['POST','/usuarios/login','Login pelo BFF','Repassa o login ao serviço de Usuário e devolve o token.','{\n  "email": "maria@email.com",\n  "senha": "minhaSenha123"\n}','200 OK\n\nBearer eyJhbGciOiJIUzI1NiJ9…'],
      ['POST','/tarefas','Criar tarefa pelo BFF','Repassa ao serviço de Tarefas com o mesmo token.',tk+'\n\n{\n  "nomeTarefa": "Reunião com o time",\n  "dataEvento": "15-01-2027 14:30:00"\n}','200 OK\n\n{ "id": "6789ab…", "statusNotificacaoEnum": "PENDENTE" }'],
      ['GET','/swagger-ui/index.html','Documentação Swagger','Documentação interativa de todos os endpoints, com autenticação Bearer.','','200 OK\n\n(página do Swagger UI)']
    ],
    'Usuário': [
      ['POST','/usuarios','Cadastrar usuário','Cria o usuário e criptografa a senha com BCrypt. Devolve 409 se o e-mail já existe.','{\n  "nome": "Maria Silva",\n  "email": "maria@email.com",\n  "senha": "minhaSenha123",\n  "telefones": [{ "ddd": "14", "numero": "999998888" }]\n}','200 OK\n\n{\n  "nome": "Maria Silva",\n  "email": "maria@email.com",\n  "telefones": [{ "id": 1, "ddd": "14", "numero": "999998888" }]\n}'],
      ['POST','/usuarios/login','Login','Autentica com Spring Security e gera um JWT válido por 1 hora.','{\n  "email": "maria@email.com",\n  "senha": "minhaSenha123"\n}','200 OK\n\nBearer eyJhbGciOiJIUzI1NiJ9…'],
      ['GET','/usuarios?email=maria@email.com','Buscar por e-mail','Devolve os dados do usuário com endereços e telefones. 404 se não existir.',tk,'200 OK\n\n{ "nome": "Maria Silva", "email": "maria@email.com", … }'],
      ['PUT','/usuarios','Atualizar dados','O e-mail sai do próprio token: o usuário só altera os próprios dados.',tk+'\n\n{ "nome": "Maria S. Souza" }','200 OK\n\n{ "nome": "Maria S. Souza", … }'],
      ['POST','/usuarios/endereco','Cadastrar endereço','Vincula um endereço ao usuário logado.',tk+'\n\n{\n  "rua": "Rua das Flores", "numero": 100,\n  "cidade": "Bauru", "estado": "SP", "cep": "17000-000"\n}','200 OK\n\n{ "id": 3, "rua": "Rua das Flores", … }'],
      ['DELETE','/usuarios/maria@email.com','Remover usuário','Remove o usuário pelo e-mail.',tk,'200 OK']
    ],
    'Tarefas': [
      ['POST','/tarefas','Criar tarefa','Salva no MongoDB com status PENDENTE e o e-mail lido do token.',tk+'\n\n{\n  "nomeTarefa": "Reunião com o time",\n  "descricao": "Revisar as entregas da sprint",\n  "dataEvento": "15-01-2027 14:30:00"\n}','200 OK\n\n{\n  "id": "6789ab…",\n  "nomeTarefa": "Reunião com o time",\n  "dataEvento": "15-01-2027 14:30:00",\n  "emailUsuario": "maria@email.com",\n  "statusNotificacaoEnum": "PENDENTE"\n}'],
      ['GET','/tarefas','Minhas tarefas','Lista as tarefas do dono do token.',tk,'200 OK\n\n[ { "nomeTarefa": "Reunião com o time", … } ]'],
      ['GET','/tarefas/eventos?dataInicial=…&dataFinal=…','Tarefas pendentes no período','Usada pelo agendamento do BFF para achar os lembretes da próxima hora.',tk,'200 OK\n\n[ { "statusNotificacaoEnum": "PENDENTE", … } ]'],
      ['PATCH','/tarefas?status=NOTIFICADO&id=6789ab…','Alterar status','Marca a tarefa como NOTIFICADO ou CANCELADO.',tk,'200 OK\n\n{ "statusNotificacaoEnum": "NOTIFICADO", … }'],
      ['DELETE','/tarefas?id=6789ab…','Excluir tarefa','Remove a tarefa pelo id.',tk,'200 OK']
    ],
    'Notificação': [
      ['POST','/email','Enviar lembrete','Monta o e-mail em HTML com Thymeleaf e envia por SMTP.','{\n  "nomeTarefa": "Reunião com o time",\n  "descricao": "Revisar as entregas da sprint",\n  "dataEvento": "15-01-2027 14:30:00",\n  "emailUsuario": "maria@email.com"\n}','200 OK\n\nAssunto: Notificação de Tarefa\n"Sua tarefa Reunião com o time está agendada para hoje às 14:30."']
    ]
  };
  let tab = 'Usuário', epi = 0;
  function drawApi() {
    $('tabs').innerHTML = Object.keys(api).map(k => `<button class="tab" role="tab" type="button" aria-selected="${k === tab}" data-k="${esc(k)}">${esc(k)}</button>`).join('');
    $('eps').innerHTML = api[tab].map(([m,p],i) => `<li><button class="ep" type="button" aria-pressed="${i === epi}" data-i="${i}"><b class="${m}">${m}</b><span>${esc(p)}</span></button></li>`).join('');
    const [m,p,h,d,rq,rs] = api[tab][epi];
    $('epdoc').innerHTML = `<h3>${esc(h)}</h3><p>${esc(d)}</p><div class="lab"><b class="badge ${m}">${m}</b><span>${esc(p)}</span></div>${rq ? `<div class="lab">Requisição</div><pre>${esc(rq)}</pre>` : ''}<div class="lab">Resposta</div><pre>${esc(rs)}</pre>`;
  }
  $('tabs').addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) { tab = b.dataset.k; epi = 0; drawApi(); } });
  $('tabs').addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const ks = Object.keys(api); tab = ks[(ks.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : ks.length - 1)) % ks.length]; epi = 0; drawApi();
    document.querySelector('.tab[aria-selected=true]').focus();
  });
  $('eps').addEventListener('click', e => { const b = e.target.closest('.ep'); if (b) { epi = +b.dataset.i; drawApi(); document.querySelector(`.ep[data-i="${epi}"]`).focus(); } });
  drawApi();

  /* JWT inspector */
  const b64u = o => btoa(JSON.stringify(o)).replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
  const iat = 1798727400, exp = iat + 3600;
  const jw = [
    {k:'Cabeçalho', v:{alg:'HS256'}, t:'Diz o algoritmo da assinatura: HMAC com SHA-256.'},
    {k:'Dados (payload)', v:{sub:'maria@email.com', iat, exp}, t:'sub é o e-mail do usuário. exp − iat = 3600 segundos: o token vale 1 hora, como no JwtUtil.'},
    {k:'Assinatura', v:null, t:'Gerada com a secret.key compartilhada entre os serviços de Usuário e de Tarefas. Se alguém alterar o payload, a assinatura não confere e o token é recusado.'}
  ];
  const enc = [b64u(jw[0].v), b64u(jw[1].v), 'Qm9vbS1leGVtcGxvLWRlLWFzc2luYXR1cmEtSFMyNTY'];
  let jp = 1;
  function drawJwt() {
    $('parts').innerHTML = enc.map((e,i) => `<button type="button" class="p${i}${i === jp ? ' sel' : ''}" data-i="${i}" aria-label="${jw[i].k}">${e}</button>`).join('<span class="dot">.</span>');
    $('ptabs').innerHTML = jw.map((x,i) => `<button type="button" data-i="${i}" aria-pressed="${i === jp}">${x.k}</button>`).join('');
    const v = jw[jp].v;
    $('jwtOut').innerHTML = v
      ? esc(JSON.stringify(v, null, 2)).replace(/"(\w+)":/g, '<span class="kw">"$1"</span>:').replace(/: "([^"]*)"/g, ': <span class="ok">"$1"</span>')
      : '<span class="dim">HMACSHA256(\n  base64Url(cabeçalho) + "." + base64Url(payload),\n  secret.key\n)</span>';
    $('jwtNote').textContent = jw[jp].t;
  }
  const pickJ = e => { const b = e.target.closest('button'); if (b) { jp = +b.dataset.i; drawJwt(); } };
  $('parts').addEventListener('click', pickJ); $('ptabs').addEventListener('click', pickJ);
  drawJwt();

  /* journey */
  const journey = [
    ['Antes da programação','Técnico de segurança do trabalho','Foram 4 anos e 11 meses na área. Foi lá que aprendi a seguir processos, prevenir falhas e cuidar dos detalhes.'],
    ['Aos 30','A mudança de carreira','Decidi recomeçar do zero, agora na programação.'],
    ['Primeiros passos','Python e dados','Comecei pela área de dados, mas não me identifiquei. Queria construir coisas.'],
    ['A escolha','Java','Escolhi Java para criar aplicações e APIs, e estudo Análise e Desenvolvimento de Sistemas.'],
    ['Hoje','Microsserviços e APIs REST','Construí o Agendador de Tarefas: 4 microsserviços com Spring Boot, JWT, OpenFeign, PostgreSQL, MongoDB e Docker.'],
    ['Próximo passo','A primeira vaga em Java','É aqui que você entra. Estou pronto para levar essa vontade de aprender para um time.']
  ];
  let ji = 4;
  $('track').insertAdjacentHTML('beforeend', journey.map(([w,t],i) => `<button class="stop" type="button" data-i="${i}"><i>${i+1}</i><span>${t}</span></button>`).join(''));
  const stops = [...document.querySelectorAll('.stop')];
  function drawJ(anim) {
    stops.forEach((s,i) => { s.setAttribute('aria-pressed', i === ji); s.classList.toggle('done', i < ji); });
    const a = stops[0].querySelector('i').getBoundingClientRect(), b = stops[ji].querySelector('i').getBoundingClientRect();
    $('trackFill').style.width = Math.max(0, b.left - a.left) + 'px';
    const [w,t,d] = journey[ji];
    $('chapterBody').innerHTML = `<small>${w}</small><h3>${t}</h3><p>${d}</p>${ji === journey.length - 1 ? '<a class="btn pri sm" href="#contato" style="margin-top:16px">Falar comigo</a>' : ''}`;
    $('prevJ').disabled = ji === 0; $('nextJ').disabled = ji === journey.length - 1;
    if (anim && !calm) { const c = $('chapter'); c.classList.remove('swap'); void c.offsetWidth; c.classList.add('swap'); }
  }
  stops.forEach(s => s.addEventListener('click', () => { ji = +s.dataset.i; drawJ(true); }));
  $('prevJ').addEventListener('click', () => { if (ji > 0) { ji--; drawJ(true); } });
  $('nextJ').addEventListener('click', () => { if (ji < journey.length - 1) { ji++; drawJ(true); } });
  $('jornada').addEventListener('keydown', e => {
    if (e.target.closest('.track,.chapter') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); ji = Math.min(journey.length - 1, Math.max(0, ji + (e.key === 'ArrowRight' ? 1 : -1))); drawJ(true); stops[ji].focus(); }
  });
  const jro = new ResizeObserver(() => drawJ(false)); jro.observe($('track'));

  /* skills + filter */
  const skills = [
    ['Back-end', [['Java 21','todos','bff usuario tarefas notificacao'],['Spring Boot 4','todos','bff usuario tarefas notificacao'],['Spring Web / REST','4 APIs','bff usuario tarefas notificacao'],['Spring Cloud OpenFeign','BFF e Tarefas','bff tarefas'],['@Scheduled e cron','BFF','bff'],['MapStruct','Tarefas','tarefas']]],
    ['Segurança e dados', [['Spring Security','Usuário e Tarefas','usuario tarefas'],['JWT + BCrypt','Usuário e Tarefas','usuario tarefas'],['Spring Data JPA','Usuário','usuario'],['PostgreSQL','Usuário','usuario'],['MongoDB','Tarefas','tarefas'],['Spring Mail + Thymeleaf','Notificação','notificacao']]],
    ['Ferramentas', [['Docker e Compose','todos','bff usuario tarefas notificacao'],['GitHub Actions','CI em cada PR','bff usuario tarefas notificacao'],['Gradle','Usuário, Tarefas, Notificação','usuario tarefas notificacao'],['Maven','BFF','bff'],['Swagger / OpenAPI','BFF','bff'],['Git, IntelliJ e Postman','dia a dia','']]]
  ];
  $('skills').innerHTML = skills.map(([h, r]) => `<div class="card"><h3>${h}</h3><ul class="rows">${r.map(([a,b,s]) => `<li data-s="${s}"><b>${a}</b><span>${b}</span></li>`).join('')}</ul></div>`).join('');
  const chipList = [['','Todos'],['bff','BFF'],['usuario','Usuário'],['tarefas','Tarefas'],['notificacao','Notificação']];
  let chip = '';
  function drawChips() {
    $('chips').innerHTML = chipList.map(([k,l]) => `<button class="chip" type="button" data-k="${k}" aria-pressed="${k === chip}">${l}</button>`).join('');
    document.querySelectorAll('.rows li').forEach(li => {
      const has = !chip || li.dataset.s.split(' ').includes(chip);
      li.classList.toggle('off', !has); li.classList.toggle('match', !!chip && has);
    });
  }
  $('chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { chip = b.dataset.k; drawChips(); document.querySelector(`.chip[data-k="${chip}"]`).focus(); } });
  drawChips();

  /* offer */
  const offer = [
    ['APIs REST sob medida', 'Back-end em Java e Spring Boot para o seu sistema ou aplicativo, organizado em camadas e documentado com Swagger.'],
    ['Login e segurança', 'Cadastro, login e proteção de rotas com Spring Security e JWT, com senhas criptografadas.'],
    ['Integração entre sistemas', 'Comunicação entre serviços e APIs externas com OpenFeign, e rotinas automáticas como lembretes e envio de e-mails.'],
    ['Banco de dados e Docker', 'Modelagem em PostgreSQL ou MongoDB e a aplicação empacotada em Docker, pronta para subir.']
  ];
  $('offer').innerHTML = offer.map(([h, p]) => `<div class="card"><h3>${h}</h3><p>${p}</p></div>`).join('');

  /* instagram posts */
  const cup = '<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 8l44 25v54L60 112 16 87V33z" fill="#161B22" stroke="#F97316" stroke-width="2.5"/><path d="M38 52h38v20a14 14 0 01-14 14h-10a14 14 0 01-14-14z" fill="none" stroke="#F97316" stroke-width="4"/><path d="M76 58h5a7 7 0 010 14h-5" fill="none" stroke="#F97316" stroke-width="4"/><path d="M50 44c-3-4 3-6 0-10M60 44c-3-4 3-6 0-10M70 44c-3-4 3-6 0-10" fill="none" stroke="#F97316" stroke-width="3" stroke-linecap="round"/></svg>';
  const term = '<svg viewBox="0 0 120 100" aria-hidden="true"><rect x="6" y="8" width="108" height="84" rx="10" fill="#161B22" stroke="#30363d" stroke-width="2"/><circle cx="20" cy="20" r="4" fill="#F85149"/><circle cx="32" cy="20" r="4" fill="#F97316"/><circle cx="44" cy="20" r="4" fill="#3FB950"/><path d="M20 44l12 9-12 9" fill="none" stroke="#F97316" stroke-width="4" stroke-linecap="round"/><path d="M40 64h30" stroke="#8B949E" stroke-width="4" stroke-linecap="round"/><path d="M20 78h60" stroke="#30363d" stroke-width="4" stroke-linecap="round"/></svg>';
  const bolt = '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="44" fill="#161B22" stroke="#F97316" stroke-width="3"/><path d="M60 30v30" stroke="#F97316" stroke-width="7" stroke-linecap="round"/><path d="M42 42a26 26 0 1036 0" fill="none" stroke="#F97316" stroke-width="7" stroke-linecap="round"/></svg>';
  const bug = '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="10" y="20" width="100" height="80" rx="10" fill="#161B22" stroke="#30363d" stroke-width="2"/><path d="M28 46l16 16M44 46L28 62" stroke="#F85149" stroke-width="5" stroke-linecap="round"/><path d="M56 50h40M56 60h28M28 80h64" stroke="#8B949E" stroke-width="4" stroke-linecap="round"/></svg>';
  const posts = [
    ['Você está cometendo esses 5 erros em Java?','Todo iniciante passa por eles. A diferença é corrigir rápido.', bug, 'Carrossel'],
    ['E se o seu Java conversasse com a IA?','O Spring AI liga o seu código a modelos de linguagem.', term, 'Carrossel'],
    ['Você ainda escreve Java como em 2010?','O Java moderno mudou muito. E isso cai em vaga.', cup, 'Carrossel'],
    ['Você sabe o que é Spring Boot, de verdade?','Em 30 segundos, sem enrolação.', bolt, 'Reel']
  ];
  $('posts').innerHTML = posts.map(([h,p,art,k]) => `<a class="post" href="https://www.instagram.com/leorigheto.dev/" target="_blank" rel="noopener"><span class="ph"><img src="assets/logo.png" alt="">leorigheto<i>.dev</i></span><h3>${h}</h3><p>${p}</p><span class="art">${art}</span><span class="kind">${k} · ver no Instagram →</span></a>`).join('');

  /* copy buttons */
  const copy = (btn, text, label) => btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(text); btn.textContent = 'Copiado!'; }
    catch { btn.textContent = 'Não deu para copiar'; }
    setTimeout(() => btn.textContent = label, 1800);
  });
  copy($('copyMail'), 'leonardo.righeto@outlook.com.br', 'Copiar e-mail');
  copy($('copyCode'), $('code').textContent, 'Copiar');
}
