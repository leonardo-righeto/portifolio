{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gh = 'https://github.com/leonardo-righeto/';
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- diagram details ---------- */
  const svc = {
    cliente: {n:'Cliente', d:'Front-end, Postman ou o Swagger UI do BFF. Fala só com o BFF e envia o token JWT no header Authorization.', t:['REST','JSON','Bearer token']},
    bff: {n:'BFF Agendador de Tarefas', p:':8083', r:'bff-agendador-tarefas', d:'Porta de entrada única. Repassa as chamadas com OpenFeign, traduz erros com um ErrorDecoder e roda o agendamento que dispara os lembretes.', t:['OpenFeign','@Scheduled','Swagger','Maven']},
    usuario: {n:'Usuário', p:':8080', r:'usuario', d:'Cadastro de usuários, endereços e telefones. Login com Spring Security, senhas em BCrypt e emissão do token JWT.', t:['Spring Security','JWT','JPA','PostgreSQL']},
    tarefas: {n:'Agendador de Tarefas', p:':8081', r:'agendador-tarefas', d:'CRUD de tarefas no MongoDB com status de notificação. Valida o token no serviço de Usuário via OpenFeign.', t:['MongoDB','OpenFeign','MapStruct']},
    notificacao: {n:'Notificação', p:':8082', r:'notificacao', d:'Monta o e-mail em HTML com Thymeleaf e envia por SMTP. Credenciais fora do código, em variáveis de ambiente.', t:['Spring Mail','Thymeleaf']},
    postgres: {n:'PostgreSQL', d:'Banco relacional do serviço de Usuário, com relacionamentos um-para-muitos em JPA.', t:['SQL','JPA / Hibernate']},
    mongo: {n:'MongoDB', d:'Banco NoSQL do serviço de Tarefas, com buscas por período via query methods.', t:['NoSQL','Spring Data MongoDB']},
    smtp: {n:'Caixa de entrada', d:'Onde o lembrete chega: nome da tarefa, horário e descrição.', t:['E-mail HTML']}
  };
  const out = $('out'), ptitle = $('ptitle');
  const nodes = [...document.querySelectorAll('#diagram .node')];
  let running = false;
  const log = html => { out.insertAdjacentHTML('beforeend', `<span class="ln">${html}</span>`); out.scrollTop = out.scrollHeight; };

  function show(id) {
    if (running) return;
    const s = svc[id]; if (!s) return;
    nodes.forEach(n => n.classList.toggle('on', n.dataset.id === id));
    ptitle.textContent = s.r || s.n;
    out.innerHTML = `<h3>${esc(s.n)}${s.p ? `<em>${esc(s.p)}</em>` : ''}</h3><p>${esc(s.d)}</p><ul class="tags">${s.t.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${s.r ? `<p><a class="goto" href="${gh}${s.r}" target="_blank" rel="noopener">Ver código no GitHub →</a></p>` : ''}`;
    out.scrollTop = 0;
  }
  nodes.forEach(n => {
    n.addEventListener('click', () => show(n.dataset.id));
    n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(n.dataset.id); } });
  });

  /* ---------- reminder flow simulation ---------- */
  const pkt = $('pkt');
  function travel(edge, back) {
    const p = $('e-' + edge); p.classList.add('live');
    if (calm) return sleep(200).then(() => p.classList.remove('live'));
    const L = p.getTotalLength(), dur = Math.max(340, L * 2.8), t0 = performance.now();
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
  const flow = [
    [null,0,'bff', '<span class="or">⏰ @Scheduled: buscando tarefas da próxima hora</span>'],
    ['bu',0,'usuario', req('POST','/usuarios/login','Usuário')],
    ['bu',1,'bff', '<span class="ok">200</span> Bearer eyJhbGciOiJIUzI1NiJ9…'],
    ['bt',0,'tarefas', req('GET','/tarefas/eventos','Tarefas')],
    ['tm',0,'mongo', 'find({ status: <span class="ok">"PENDENTE"</span> })'],
    ['tm',1,'tarefas', '<span class="ok">✔ 1 tarefa encontrada</span>'],
    ['bt',1,'bff', '<span class="ok">200</span> [ { "nomeTarefa": <span class="ok">"Reunião com o time"</span> } ]'],
    ['bn',0,'notificacao', req('POST','/email','Notificação')],
    ['nm',0,'smtp', '<span class="ok">✉ e-mail enviado</span>'],
    ['bn',1,'bff', '<span class="ok">200 OK</span>'],
    ['bt',0,'tarefas', req('PATCH','/tarefas?status=NOTIFICADO','Tarefas')],
    ['bt',1,'bff', '<span class="ok">✔ status NOTIFICADO: o lembrete não é enviado de novo</span>']
  ];
  const simBtn = $('simBtn');
  simBtn.addEventListener('click', async () => {
    if (running) return;
    running = true; simBtn.disabled = true;
    nodes.forEach(n => n.classList.remove('on', 'hot'));
    out.innerHTML = ''; ptitle.textContent = 'fluxo de lembretes · dados de exemplo';
    for (const [edge, back, to, line] of flow) {
      if (edge) await travel(edge, back);
      nodes.forEach(n => n.classList.toggle('hot', n.dataset.id === to));
      log(line);
      await sleep(calm ? 100 : 220);
    }
    pkt.setAttribute('cx', -20); pkt.setAttribute('cy', -20);
    nodes.forEach(n => n.classList.remove('hot'));
    simBtn.disabled = false; running = false;
  });
  out.innerHTML = '<span class="ln dim">Toque em um serviço para ver o que ele faz, ou em “Ver o fluxo funcionando”.</span>';

  /* ---------- proof: job requirement → evidence ---------- */
  const proof = [
    ['APIs REST com Spring Boot', '31 endpoints em 4 serviços, com DTOs e tratamento global de erros.', 'usuario'],
    ['Segurança', 'Spring Security, JWT e BCrypt; a API identifica o usuário pelo token.', 'usuario'],
    ['Integração entre serviços', 'OpenFeign com ErrorDecoder para traduzir os erros entre serviços.', 'bff-agendador-tarefas'],
    ['Bancos SQL e NoSQL', 'PostgreSQL com JPA e MongoDB com Spring Data.', 'agendador-tarefas'],
    ['Docker e CI', 'Dockerfile em cada serviço, Docker Compose e build no GitHub Actions.', 'bff-agendador-tarefas']
  ];
  $('proof').innerHTML = proof.map(([h,d,r]) => `<li><b>${h}</b><a href="${gh}${r}" target="_blank" rel="noopener">ver código →</a><span>${d}</span></li>`).join('');

  /* ---------- repos ---------- */
  const repos = [
    ['bff-agendador-tarefas', ':8083', 'Porta de entrada, Swagger e agendamento dos lembretes.'],
    ['usuario', ':8080', 'Usuários e autenticação com Spring Security, JWT e PostgreSQL.'],
    ['agendador-tarefas', ':8081', 'Tarefas no MongoDB, com validação de token entre serviços.'],
    ['notificacao', ':8082', 'E-mails em HTML com Thymeleaf e Spring Mail.']
  ];
  $('repos').innerHTML = repos.map(([n,p,d]) => `<a class="repo" href="${gh}${n}" target="_blank" rel="noopener"><span class="port">${p}</span><h3>${n}</h3><p>${d}</p><span class="go">Ver no GitHub →</span></a>`).join('');

  /* ---------- skills ---------- */
  const skills = [
    ['Back-end', [['Java 21','todos os serviços'],['Spring Boot 4','todos os serviços'],['APIs REST','4 serviços'],['Spring Cloud OpenFeign','BFF e Tarefas'],['@Scheduled','BFF']]],
    ['Segurança e dados', [['Spring Security','Usuário e Tarefas'],['JWT e BCrypt','Usuário e Tarefas'],['Spring Data JPA','Usuário'],['PostgreSQL','Usuário'],['MongoDB','Tarefas']]],
    ['Ferramentas', [['Docker e Docker Compose','todos os serviços'],['GitHub Actions','build em cada PR'],['Git e GitHub','branches e Pull Requests'],['Gradle e Maven','build'],['Swagger, Postman e IntelliJ','dia a dia']]]
  ];
  $('skills').innerHTML = skills.map(([h, r]) => `<div class="card"><h3>${h}</h3><ul class="rows">${r.map(([a,b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul></div>`).join('');

  /* ---------- copy e-mail ---------- */
  const mail = $('copyMail');
  mail.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('leonardo.righeto@outlook.com.br'); mail.textContent = 'E-mail copiado!'; }
    catch { mail.textContent = 'leonardo.righeto@outlook.com.br'; }
    setTimeout(() => mail.textContent = 'Copiar e-mail', 2200);
  });
}
