{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gh = 'https://github.com/leonardo-righeto/';
  const link = r => /^https?:\/\//.test(r) ? r : gh + r;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const P = window.PROJETOS || [];

  const diagram = $('diagram'), out = $('out'), ptitle = $('ptitle'), simBtn = $('simBtn');
  let cur = 0, token = 0, running = false, nodes = [];

  /* ---------- diagram drawing ---------- */
  function nodeSvg(n) {
    const { x, y, w = 160, h = 66 } = n, t = esc(n.titulo), s = esc(n.sub || '');
    let body;
    if (n.tipo === 'cliente') {
      body = `<rect class="box" x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/>
        <circle class="ic" cx="${x + 24}" cy="${y + 24}" r="6"/><path class="ic" d="M${x + 14} ${y + 42}c2-7 18-7 20 0"/>
        <text class="t" x="${x + 42}" y="${y + 28}">${t}</text><text class="s" x="${x + 42}" y="${y + 45}">${s}</text>`;
    } else if (n.tipo === 'banco') {
      const r = w / 2, cx = x + r;
      body = `<path class="box" d="M${x} ${y}v34c0 6 ${r * .45} 10 ${r} 10s${r}-4 ${r}-10v-34"/>
        <ellipse class="box" cx="${cx}" cy="${y}" rx="${r}" ry="10"/>
        <text class="t" x="${cx}" y="${y + 32}" text-anchor="middle" style="font-size:13px">${t}</text>`;
    } else if (n.tipo === 'email') {
      body = `<rect class="box" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>
        <path class="ic" d="M${x} ${y + 8}l${w / 2} 26 ${w / 2}-26"/>
        <text class="t" x="${x + w / 2}" y="${y + h + 20}" text-anchor="middle" style="font-size:13px">${t}</text>`;
    } else {
      body = `<rect class="box" x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/>
        <text class="t" x="${x + 18}" y="${y + 28}">${t}</text><text class="s" x="${x + 18}" y="${y + 48}">${s}</text>`;
      if (n.relogio) {
        const cx = x + w - 24, cy = y + 26;
        body += `<circle cx="${cx}" cy="${cy}" r="12" fill="#24170d"/><path d="M${cx} ${cy - 7}v7l5 3" stroke="#F97316" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      }
    }
    return `<g class="node" data-id="${esc(n.id)}" tabindex="0" role="button" aria-label="${t}">${body}</g>`;
  }

  function drawDiagram(p) {
    const g = p.diagrama;
    diagram.setAttribute('viewBox', g.viewBox || '0 0 640 400');
    diagram.setAttribute('aria-label', 'Diagrama do projeto ' + p.nome);
    diagram.innerHTML =
      '<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#30363d"/></marker></defs>' +
      g.arestas.map(a => `<path id="e-${esc(a.id)}" class="wire" d="${esc(a.d)}" marker-end="url(#ar)"${a.tracejada ? ' stroke-dasharray="4 4"' : ''}/>`).join('') +
      (g.rotulos || []).map(r => `<text class="lbl" x="${r.x}" y="${r.y}">${esc(r.texto)}</text>`).join('') +
      g.nos.map(nodeSvg).join('') +
      '<circle id="pkt" r="6" cx="-20" cy="-20"/>';
    nodes = [...diagram.querySelectorAll('.node')];
    nodes.forEach(n => {
      n.addEventListener('click', () => show(n.dataset.id));
      n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(n.dataset.id); } });
    });
  }

  /* ---------- details panel ---------- */
  const log = html => { out.insertAdjacentHTML('beforeend', `<span class="ln">${html}</span>`); out.scrollTop = out.scrollHeight; };
  function idle() {
    ptitle.textContent = 'detalhes';
    out.innerHTML = '<span class="ln dim">Toque em uma caixa para ver o que ela faz, ou em “Ver o fluxo funcionando”.</span>';
  }
  function show(id) {
    if (running) return;
    const s = (P[cur].detalhes || {})[id]; if (!s) return;
    nodes.forEach(n => n.classList.toggle('on', n.dataset.id === id));
    ptitle.textContent = s.r || s.n;
    out.innerHTML = `<h3>${esc(s.n)}${s.p ? `<em>${esc(s.p)}</em>` : ''}</h3><p>${esc(s.d)}</p>` +
      (s.t ? `<ul class="tags">${s.t.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '') +
      (s.r ? `<p><a class="goto" href="${link(s.r)}" target="_blank" rel="noopener">Ver código no GitHub →</a></p>` : '');
    out.scrollTop = 0;
  }

  /* ---------- flow simulation ---------- */
  function fmt(l) {
    if (typeof l === 'object') return `<span class="${esc(l.cor || '')}">${esc(l.texto)}</span>`;
    const m = l.match(/^(GET|POST|PUT|PATCH|DELETE) (\S+)(?: → (.+))?$/);
    if (m) return `<span class="m ${m[1]}">${m[1]}</span> ${esc(m[2])}${m[3] ? ` <span class="dim">→ ${esc(m[3])}</span>` : ''}`;
    const s = l.match(/^(\d{3})(\s.*)?$/);
    if (s) return `<span class="${s[1] < 400 ? 'ok' : 'err'}">${s[1]}</span>${esc(s[2] || '')}`;
    return esc(l);
  }
  function travel(edge, back, my) {
    const p = $('e-' + edge), pkt = $('pkt');
    if (!p) return Promise.resolve();
    p.classList.add('live');
    if (calm) return sleep(200).then(() => p.classList.remove('live'));
    const L = p.getTotalLength(), dur = Math.max(340, L * 2.8), t0 = performance.now();
    return new Promise(res => {
      const step = now => {
        if (my !== token) return res();
        let k = Math.min(1, (now - t0) / dur); k = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
        const pt = p.getPointAtLength((back ? 1 - k : k) * L);
        pkt.setAttribute('cx', pt.x); pkt.setAttribute('cy', pt.y);
        if (k < 1) requestAnimationFrame(step); else { p.classList.remove('live'); res(); }
      };
      requestAnimationFrame(step);
    });
  }
  async function run() {
    if (running) return;
    const p = P[cur], my = ++token;
    running = true; simBtn.disabled = true;
    nodes.forEach(n => n.classList.remove('on', 'hot'));
    out.innerHTML = ''; ptitle.textContent = p.fluxo.titulo || 'fluxo';
    for (const [edge, back, to, line] of p.fluxo.passos) {
      if (edge) await travel(edge, back, my);
      if (my !== token) return;
      nodes.forEach(n => n.classList.toggle('hot', n.dataset.id === to));
      log(fmt(line));
      await sleep(calm ? 100 : 220);
      if (my !== token) return;
    }
    const pkt = $('pkt'); pkt.setAttribute('cx', -20); pkt.setAttribute('cy', -20);
    nodes.forEach(n => n.classList.remove('hot'));
    simBtn.disabled = false; running = false;
  }
  simBtn.addEventListener('click', run);

  /* ---------- project details section ---------- */
  function drawProject(p) {
    $('pNome').textContent = p.nome;
    $('pResumo').innerHTML = p.resumo;
    const nums = p.numeros || [];
    $('facts').hidden = !nums.length;
    $('facts').innerHTML = nums.map(([b, s]) => `<div><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('');
    $('fiz').innerHTML = (p.fiz || []).map(x => `<li>${x}</li>`).join('');
    const pr = p.provas || [];
    $('proofBox').hidden = !pr.length;
    $('proof').innerHTML = pr.map(([h, d, r]) => `<li><b>${esc(h)}</b>${r ? `<a href="${link(r)}" target="_blank" rel="noopener">ver código →</a>` : ''}<span>${esc(d)}</span></li>`).join('');
    $('repos').innerHTML = (p.repos || []).map(([n, d, txt]) => `<a class="repo" href="${link(n)}" target="_blank" rel="noopener"><span class="port">${esc(d || '')}</span><h3>${esc(n.replace(/^https?:\/\/github\.com\/[^/]+\//, ''))}</h3><p>${esc(txt)}</p><span class="go">Ver no GitHub →</span></a>`).join('');
  }

  /* ---------- project switching ---------- */
  const tabBars = [$('heroTabs'), $('projTabs')];
  function select(i) {
    token++; running = false; simBtn.disabled = false;
    cur = i;
    const p = P[i];
    $('vTitle').textContent = (i === 0 ? 'Projeto principal: ' : 'Projeto: ') + p.nome;
    drawDiagram(p); idle(); drawProject(p);
    tabBars.forEach(b => b.querySelectorAll('button').forEach((x, k) => x.setAttribute('aria-pressed', k === i)));
  }
  tabBars.forEach(b => {
    b.hidden = P.length < 2;
    b.innerHTML = P.map((p, i) => `<button type="button" data-i="${i}" aria-pressed="false">${esc(p.nome)}</button>`).join('');
    b.addEventListener('click', e => { const x = e.target.closest('button'); if (x) select(+x.dataset.i); });
  });
  $('runHere').addEventListener('click', () => {
    $('viewer').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
    setTimeout(run, calm ? 0 : 550);
  });
  if (P.length) select(0);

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
