/* Barros Brasil — proposta de site */
(() => {
'use strict';

/* Número do WhatsApp da Barros Brasil (DDI + DDD + número, só dígitos).
   TROCAR pelo número oficial antes de publicar o site definitivo. */
const WHATS = '5562999999999';

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = () => innerWidth <= 768;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

$('#ano').textContent = new Date().getFullYear();

/* ---------------- Topo ---------------- */
const topo = $('#topo');
let ultimoY = 0;
const burger = $('#burger'), menu = $('#menu');
addEventListener('scroll', () => {
  const y = scrollY;
  topo.classList.toggle('rolou', y > 40);
  topo.classList.toggle('esconde', y > 700 && y > ultimoY && !menu.classList.contains('aberto'));
  ultimoY = y;
}, { passive: true });

burger.addEventListener('click', () => {
  const aberto = menu.classList.toggle('aberto');
  burger.setAttribute('aria-expanded', aberto);
  document.body.style.overflow = aberto ? 'hidden' : '';
});
$$('#menu a, #menu button').forEach(a => a.addEventListener('click', () => {
  menu.classList.remove('aberto'); burger.setAttribute('aria-expanded', false); document.body.style.overflow = '';
}));

/* ---------------- Hero: campo de fileiras em perspectiva ---------------- */
(() => {
  const cv = $('#campo'), ctx = cv.getContext('2d');
  let w, h, dpr, t = 0, inicio = performance.now(), mx = 0, alvoMx = 0, visivel = true;
  const tam = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  tam(); addEventListener('resize', tam);
  addEventListener('pointermove', e => { alvoMx = (e.clientX / innerWidth - .5); }, { passive: true });
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(cv);

  const desenha = (agora) => {
    requestAnimationFrame(desenha);
    if (!visivel) return;
    const prog = reduz ? 1 : clamp((agora - inicio) / 2600);
    const ease = 1 - Math.pow(1 - prog, 3);
    if (!reduz) t += .0016;
    mx += (alvoMx - mx) * .04;
    ctx.clearRect(0, 0, w, h);
    const hz = h * (mobile() ? .5 : .46);
    const vx = w * (mobile() ? .5 : .64) + mx * w * .08;
    const fundo = h - hz;

    // fileiras (convergem para o horizonte)
    const n = mobile() ? 22 : 40;
    for (let i = 0; i <= n; i++) {
      const xb = -w * 1.2 + (i / n) * w * 3.4 + mx * w * .2;
      const yFim = hz + fundo * ease;
      const k = (yFim - hz) / fundo;
      const g = ctx.createLinearGradient(0, hz, 0, h);
      g.addColorStop(0, 'rgba(221,179,106,0)');
      g.addColorStop(1, 'rgba(221,179,106,.42)');
      ctx.strokeStyle = g; ctx.lineWidth = .8;
      ctx.beginPath(); ctx.moveTo(vx, hz); ctx.lineTo(vx + (xb - vx) * k, yFim); ctx.stroke();
    }
    // linhas transversais avançando em direção ao observador
    const m = 18;
    for (let j = 0; j < m; j++) {
      const d = ((j / m) + t) % 1;
      const p = Math.pow(d, 2.4);
      const y = hz + fundo * p;
      if (y > hz + fundo * ease) continue;
      const largura = (w * 1.9) * p + 20;
      ctx.strokeStyle = `rgba(221,179,106,${(p * .32).toFixed(3)})`;
      ctx.lineWidth = .6 + p * .6;
      ctx.beginPath(); ctx.moveTo(vx - largura, y); ctx.lineTo(vx + largura, y); ctx.stroke();
    }
  };
  requestAnimationFrame(desenha);
})();

/* ---------------- Ficha de exemplo no hero ---------------- */
(() => {
  const casos = [
    { p: 'Ampliação de padaria', l: 'Pronampe' },
    { p: 'Usina solar na fazenda', l: 'FCO Rural' },
    { p: 'Galpão para indústria', l: 'FCO Empresarial' },
    { p: 'Capital com imóvel em garantia', l: 'Crédito com garantia de imóvel' }
  ];
  const status = ['Conversa inicial', 'Análise de viabilidade', 'Carta Consulta e documentos', 'Em análise no banco', 'Recurso liberado'];
  const lis = $$('#fichaEtapas li'), proj = $('#fichaProj'), lin = $('#fichaLinha'), st = $('#fichaStatus');
  let c = 0, e = 0;
  const pinta = () => {
    lis.forEach((li, i) => { li.className = i < e ? 'feita' : i === e ? 'agora' : ''; });
    if (e === 4) lis[4].className = 'feita';
    st.textContent = status[e];
  };
  pinta();
  if (reduz) return;
  setInterval(() => {
    e++;
    if (e > 4) {
      e = 0; c = (c + 1) % casos.length;
      proj.style.opacity = lin.style.opacity = 0;
      setTimeout(() => { proj.textContent = casos[c].p; lin.textContent = casos[c].l; proj.style.opacity = lin.style.opacity = 1; }, 400);
    }
    pinta();
  }, 1700);
})();

/* ---------------- Revelações pontuais ---------------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
}), { threshold: .4 });
$$('.risco, .final').forEach(el => io.observe(el));

/* ---------------- Perfis (faixas) ---------------- */
$$('.faixa').forEach(f => {
  const ativa = () => { $$('.faixa').forEach(x => x.classList.toggle('ativa', x === f)); };
  f.addEventListener('mouseenter', () => { if (!mobile()) ativa(); });
  f.addEventListener('click', () => {
    if (!f.classList.contains('ativa')) { ativa(); return; }
    filtrar(f.dataset.perfil);
    $('#linhas').scrollIntoView({ behavior: reduz ? 'auto' : 'smooth' });
  });
});

/* ---------------- As três perguntas ---------------- */
(() => {
  const num = $('#numGigante'), barra = $('#perguntasBarra');
  const pgs = $$('.pergunta');
  const marca = (n) => {
    pgs.forEach(p => p.classList.toggle('ativa', p.dataset.n === n));
    if (num.textContent === n) return;
    num.classList.add('troca');
    setTimeout(() => { num.textContent = n; num.classList.remove('troca'); }, 250);
    barra.style.width = (n / 3 * 100) + '%';
  };
  const obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) marca(e.target.dataset.n); }),
    { rootMargin: '-45% 0px -45% 0px' });
  pgs.forEach(p => obs.observe(p));
  const fecho = $('.perguntas-fecho'); fecho.dataset.n = '3'; obs.observe(fecho);
  pgs[0].classList.add('ativa');
})();

/* ---------------- Mapa de linhas: metrô ---------------- */
const ESTACOES = {
  giro:     { nome: ['Capital de giro'], x: 980, y1: 140, y2: 172, lx: 980, ly: 118, a: 'middle' },
  dividas:  { nome: ['Renegociar', 'dívidas'], x: 1020, y1: 324, y2: 360, lx: 1046, ly: 337, a: 'start' },
  imovel:   { nome: ['Imóvel como garantia'], x: 930, y: 466, lx: 930, ly: 504, a: 'middle' },
  obras:    { nome: ['Obras e ampliação'], x: 230, y1: 132, y2: 164, lx: 230, ly: 112, a: 'middle' },
  maquinas: { nome: ['Máquinas e', 'equipamentos'], x: 140, y1: 318, y2: 358, lx: 116, ly: 333, a: 'end' },
  custeio:  { nome: ['Custeio da safra'], x: 240, y: 498, lx: 240, ly: 536, a: 'middle' },
  solar:    { nome: ['Energia solar'], x: 600, y: 100, lx: 600, ly: 76, a: 'middle' },
  ambiental:{ nome: ['Regularização ambiental'], x: 600, y: 560, lx: 600, ly: 600, a: 'middle' }
};
const LINHAS = [
  { id: 'FCO Empresarial', cor: '#DDB36A', d: 'M600 314 H420 L260 154 H200 L140 214 V330', est: ['obras', 'maquinas'], perfis: ['empresa'], img: 'fco-empresarial',
    para: 'Investimento para empresas instaladas no Centro-Oeste, com recursos do fundo constitucional da região.',
    serve: ['Obras e reformas ligadas à atividade', 'Máquinas e equipamentos', 'Capital de giro associado ao investimento'],
    quem: ['Empresas de todos os portes em GO, MT, MS e DF', 'Projetos com viabilidade demonstrada'] },
  { id: 'Obras e empreendimentos', cor: '#B9A3DB', d: 'M600 302 H432 L272 142 H230', est: ['obras'], perfis: ['imobiliario'], img: 'empreendimento',
    para: 'Estruturação do financiamento de obras, galpões e empreendimentos.',
    serve: ['Construção e ampliação', 'Galpões e estruturas da atividade', 'Empreendimentos com fluxo de vendas'],
    quem: ['Construtoras e incorporadoras', 'Empresas que precisam ampliar a estrutura'] },
  { id: 'FCO Rural', cor: '#8FC29A', d: 'M600 338 H420 L260 498 H200 L140 438 V346', est: ['custeio', 'maquinas'], perfis: ['rural'], img: 'fco-rural',
    para: 'Crédito do fundo constitucional para investir e custear a produção no campo.',
    serve: ['Custeio e investimento na produção', 'Máquinas, implementos e benfeitorias', 'Energia solar e irrigação'],
    quem: ['Produtores e cooperativas do Centro-Oeste', 'Propriedades com a situação ambiental em dia'] },
  { id: 'Pronampe', cor: '#E58A4E', d: 'M600 310 H800 L960 150 H980', est: ['giro'], perfis: ['empresa'], img: 'pronampe',
    para: 'Programa do governo para micro e pequenas empresas, com mais prazo e juros menores.',
    serve: ['Capital de giro', 'Investimentos no negócio', 'Fôlego para atravessar a sazonalidade'],
    quem: ['Microempresas e empresas de pequeno porte', 'Negócios com faturamento comprovado'] },
  { id: 'ProCred 360', cor: '#F2E3B6', d: 'M600 322 H812 L972 162 H980', est: ['giro'], perfis: ['empresa'], img: 'procred',
    para: 'Linha voltada a microempreendedores com faturamento anual de até R$ 360 mil.',
    serve: ['Capital de giro', 'Pequenos investimentos', 'Organização do caixa'],
    quem: ['Microempreendedores individuais', 'Microempresas com faturamento de até R$ 360 mil por ano'] },
  { id: 'Desenrola Empresas', cor: '#E07A7A', d: 'M600 334 H1020', est: ['dividas'], perfis: ['empresa'], img: 'desenrola',
    para: 'Renegociação de dívidas de pequenos negócios para recuperar o fôlego do caixa.',
    serve: ['Renegociar dívidas em atraso', 'Reorganizar o fluxo de caixa', 'Voltar a ter acesso ao crédito'],
    quem: ['Pequenos negócios com dívidas bancárias', 'Empresas que querem regularizar o cadastro'] },
  { id: 'Crédito com garantia de imóvel', cor: '#86B8D9', d: 'M600 346 H780 L900 466 H970 L1020 416 V350', est: ['imovel', 'dividas'], perfis: ['imobiliario', 'empresa'], img: 'garantia-imovel',
    para: 'O imóvel entra como garantia e abre acesso a prazos maiores e taxas menores.',
    serve: ['Capital para o negócio', 'Troca de dívidas caras por uma mais barata', 'Novos projetos e investimentos'],
    quem: ['Proprietários de imóveis residenciais ou comerciais', 'Empresas e pessoas com objetivo definido'] },
  { id: 'Energia fotovoltaica', cor: '#F2CF5B', d: 'M600 300 V100', est: ['solar'], perfis: ['empresa', 'rural'], img: 'solar',
    para: 'Financie a usina solar e pague com a economia na conta de energia.',
    serve: ['Usinas solares em empresas', 'Energia para irrigação e galpões rurais', 'Redução do custo fixo de energia'],
    quem: ['Empresas com conta de energia alta', 'Produtores rurais e agroindústrias'] },
  { id: 'Licenciamento ambiental', cor: '#5FB38A', tracejada: true, d: 'M600 360 V560', est: ['ambiental'], perfis: ['ambiental', 'rural', 'empresa', 'imobiliario'], img: 'ambiental',
    para: 'Exigência para liberar o recurso. Conduzimos junto com o crédito, desde o começo.',
    serve: ['Diagnóstico da atividade', 'Pedido e acompanhamento da licença', 'Atendimento às condicionantes'],
    quem: ['Empresas e propriedades que vão financiar', 'Quem precisa regularizar a atividade'] }
];
const NS = 'http://www.w3.org/2000/svg';
const metro = $('#metro'), gRotas = $('#metroRotas'), gEst = $('#metroEstacoes'), trem = $('#trem');
const legenda = $('#legenda'), painelCheio = $('#painelCheio'), painelVazio = $('#painelVazio');
const nomeEst = k => ESTACOES[k].nome.join(' ');

LINHAS.forEach((l, i) => {
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', l.d); p.setAttribute('class', 'rota' + (l.tracejada ? ' tracejada' : ''));
  p.style.stroke = l.cor; p.dataset.i = i;
  gRotas.appendChild(p); l.el = p;
  // área de toque mais larga
  const t = document.createElementNS(NS, 'path');
  t.setAttribute('d', l.d); t.setAttribute('class', 'rota-toque'); t.dataset.i = i;
  gRotas.appendChild(t);
});
Object.entries(ESTACOES).forEach(([k, e]) => {
  const g = document.createElementNS(NS, 'g');
  g.setAttribute('class', 'estacao'); g.dataset.k = k; g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button');
  g.setAttribute('aria-label', 'Estação ' + nomeEst(k));
  const forma = e.y1 !== undefined
    ? `<rect x="${e.x - 13}" y="${e.y1 - 13}" width="26" height="${e.y2 - e.y1 + 26}" rx="13"/>`
    : `<circle cx="${e.x}" cy="${e.y}" r="12"/>`;
  const txt = e.nome.map((n, j) => `<tspan x="${e.lx}" dy="${j ? 20 : 0}">${n}</tspan>`).join('');
  g.innerHTML = forma + `<text x="${e.lx}" y="${e.ly}" text-anchor="${e.a}">${txt}</text>`;
  gEst.appendChild(g);
});
legenda.innerHTML = LINHAS.map((l, i) => `
  <button class="leg" role="listitem" data-i="${i}" style="--c:${l.cor}">
    <span class="leg-cor${l.tracejada ? ' tracejada' : ''}"></span>
    <span class="leg-nome">${l.id}</span>
    <span class="leg-paradas"><i>Carta Consulta</i>${l.est.map(k => `<i>${nomeEst(k)}</i>`).join('')}</span>
  </button>`).join('');

let trilhoAnim = null;
const correTrem = (l) => {
  cancelAnimationFrame(trilhoAnim);
  const len = l.el.getTotalLength(), t0 = performance.now(), dur = reduz ? 1 : 1500;
  trem.style.fill = l.cor; trem.classList.add('on');
  const passo = (t) => {
    const k = clamp((t - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const pt = l.el.getPointAtLength(len * e);
    trem.setAttribute('cx', pt.x); trem.setAttribute('cy', pt.y);
    if (k < 1) trilhoAnim = requestAnimationFrame(passo); else trem.classList.add('chegou');
  };
  trem.classList.remove('chegou');
  trilhoAnim = requestAnimationFrame(passo);
};
const destaca = (idxs, estK) => {
  metro.classList.toggle('foco', !!idxs);
  LINHAS.forEach((l, i) => l.el.classList.toggle('on', !!idxs && idxs.includes(i)));
  $$('.leg').forEach(b => b.classList.toggle('on', !!idxs && idxs.includes(+b.dataset.i)));
  $$('.estacao').forEach(g => {
    const k = g.dataset.k;
    g.classList.toggle('on', !!idxs && (k === estK || idxs.some(i => LINHAS[i].est.includes(k))));
  });
};
let selecao = null; // {tipo:'linha'|'grupo', idxs}
const fichaLinha = (l) => `
  <article class="ficha-linha" style="--c:${l.cor}">
    <div class="fl-txt">
      <p class="fl-trajeto"><span>Carta Consulta</span>${l.est.map(k => `<span>${nomeEst(k)}</span>`).join('')}</p>
      <h3>${l.id}</h3>
      <p class="fl-para">${l.para}</p>
      <div class="fl-cols">
        <div><h4>Para que serve</h4><ul>${l.serve.map(x => `<li>${x}</li>`).join('')}</ul></div>
        <div><h4>Quem pode pedir</h4><ul>${l.quem.map(x => `<li>${x}</li>`).join('')}</ul></div>
      </div>
      <button class="btn btn-ocre btn-g" data-abrir-form data-linha="${l.id}">Quero esta linha</button>
    </div>
    <img src="img/${l.img}.jpg" alt="" loading="lazy">
  </article>`;
const mostraLinha = (i) => {
  const l = LINHAS[i];
  selecao = { idxs: [i] };
  destaca([i]); correTrem(l);
  painelVazio.hidden = true; painelCheio.hidden = false;
  painelCheio.innerHTML = fichaLinha(l);
  painelCheio.firstElementChild.classList.add('entra');
};
const mostraGrupo = (idxs, titulo, estK) => {
  selecao = { idxs };
  destaca(idxs, estK); cancelAnimationFrame(trilhoAnim); trem.classList.remove('on');
  painelVazio.hidden = true; painelCheio.hidden = false;
  painelCheio.innerHTML = `<div class="grupo entra"><p class="grupo-t">${titulo}</p><div class="grupo-l">${idxs.map(i =>
    `<button class="grupo-b" data-i="${i}" style="--c:${LINHAS[i].cor}"><span class="leg-cor${LINHAS[i].tracejada ? ' tracejada' : ''}"></span>${LINHAS[i].id}</button>`).join('')}</div></div>`;
};
const mostraEstacao = (k) => {
  const idxs = LINHAS.map((l, i) => l.est.includes(k) ? i : -1).filter(i => i >= 0);
  mostraGrupo(idxs, `Linhas que chegam em ${nomeEst(k)}`, k);
};
function filtrar(perfil) {
  const nomes = { empresa: 'empresas', rural: 'produtores rurais', imobiliario: 'o setor imobiliário' };
  const idxs = LINHAS.map((l, i) => l.perfis.includes(perfil) ? i : -1).filter(i => i >= 0);
  mostraGrupo(idxs, `Linhas para ${nomes[perfil] || perfil}`);
}
const volta = () => { if (selecao) destaca(selecao.idxs); else destaca(null); };

legenda.addEventListener('click', e => { const b = e.target.closest('.leg'); if (b) { mostraLinha(+b.dataset.i); if (mobile()) $('#painel').scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' }); } });
legenda.addEventListener('mouseover', e => { const b = e.target.closest('.leg'); if (b && !mobile()) destaca([+b.dataset.i]); });
legenda.addEventListener('mouseleave', volta);
painelCheio.addEventListener('click', e => { const b = e.target.closest('.grupo-b'); if (b) mostraLinha(+b.dataset.i); });
gRotas.addEventListener('click', e => { const p = e.target.closest('[data-i]'); if (p) mostraLinha(+p.dataset.i); });
gRotas.addEventListener('mouseover', e => { const p = e.target.closest('[data-i]'); if (p) destaca([+p.dataset.i]); });
gRotas.addEventListener('mouseleave', volta);
$$('.estacao').forEach(g => {
  const ir = () => mostraEstacao(g.dataset.k);
  g.addEventListener('click', ir);
  g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ir(); } });
  g.addEventListener('mouseenter', () => { const k = g.dataset.k; destaca(LINHAS.map((l, i) => l.est.includes(k) ? i : -1).filter(i => i >= 0), k); });
  g.addEventListener('mouseleave', volta);
});
const hubAcao = () => mostraGrupo(LINHAS.map((_, i) => i), 'A Carta Consulta vem antes de qualquer linha. Escolha o seu destino:');
$('#metroHub').addEventListener('click', hubAcao);
$('#metroHub').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hubAcao(); } });

// as linhas se desenham quando o mapa aparece
LINHAS.forEach(l => { const len = l.el.getTotalLength(); l.el.style.strokeDasharray = l.tracejada ? '' : len; if (!l.tracejada) l.el.style.strokeDashoffset = len; });
new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting) return;
  metro.classList.add('aceso');
  LINHAS.forEach((l, i) => { l.el.style.transitionDelay = (i * 0.12) + 's'; if (!l.tracejada) l.el.style.strokeDashoffset = 0; });
  setTimeout(() => LINHAS.forEach(l => { l.el.style.transitionDelay = ''; l.el.style.strokeDasharray = l.tracejada ? '' : 'none'; }), 2600);
  o.disconnect();
}, { threshold: .3 }).observe(metro);

/* ---------------- Prontidão ---------------- */
(() => {
  const cks = $$('#checks input'), num = $('#medNum'), fill = $('#medFill'), ag = $('#medAgulha'), ver = $('#medVer');
  let atual = 0;
  const conta = (de, para) => {
    const t0 = performance.now();
    const passo = (t) => { const p = clamp((t - t0) / 700); num.textContent = Math.round(de + (para - de) * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(passo); };
    requestAnimationFrame(passo);
  };
  const atualiza = () => {
    const total = cks.reduce((s, c) => s + (c.checked ? +c.value : 0), 0);
    conta(atual, total); atual = total;
    fill.style.width = total + '%'; ag.style.left = `calc(${total}% - 1px)`;
    const faltas = cks.filter(c => !c.checked).map(c => c.dataset.falta);
    if (total === 0) ver.textContent = 'Comece marcando o que você já tem. Ninguém começa do zero absoluto.';
    else if (total < 50) ver.textContent = `Seu projeto ainda é uma boa ideia em construção. O próximo passo é ${faltas[0]}. A gente ajuda a organizar.`;
    else if (total < 100) ver.textContent = `Você está perto. Falta ${faltas.join(' e ')}. Com isso resolvido, o pedido chega ao banco muito mais forte.`;
    else ver.textContent = 'Tudo pronto para a Carta Consulta. Vamos levar seu projeto ao banco com a viabilidade demonstrada.';
  };
  cks.forEach(c => c.addEventListener('change', atualiza));
})();

/* ---------------- Processo: rolagem horizontal ---------------- */
(() => {
  const sec = $('#processo'), trilho = $('#trilho'), fillL = $('#trilhoFill'), etapas = $$('.etapa');
  const roda = () => {
    if (mobile()) { trilho.style.transform = ''; etapas.forEach(e => e.classList.add('chegou')); return; }
    const r = sec.getBoundingClientRect();
    // o movimento termina em 85% da rolagem; o resto segura a etapa 5 completa na tela
    const p = clamp(-r.top / ((sec.offsetHeight - innerHeight) * .85));
    const dist = trilho.scrollWidth - innerWidth;
    trilho.style.transform = `translate3d(${-p * dist}px,0,0)`;
    // ponto de chegada: começa no meio da tela e vai até o fim do trilho
    const lim = p * dist + innerWidth * (.5 + .5 * p);
    fillL.style.transform = `scaleX(${p >= 1 ? 1 : clamp(lim / trilho.scrollWidth)})`;
    etapas.forEach(e => e.classList.toggle('chegou', p >= 1 || e.offsetLeft + 36 < lim));
  };
  addEventListener('scroll', roda, { passive: true }); addEventListener('resize', roda); roda();
})();

/* ---------------- Crédito + ambiental convergem ---------------- */
(() => {
  const box = $('#convergem'), a = $('.conv-a'), b = $('.conv-b'), bg = $('.ambiental-bg img'), sec = $('#ambiental');
  const la = a.getTotalLength(), lb = b.getTotalLength();
  a.style.strokeDasharray = la; b.style.strokeDasharray = lb;
  const est1 = [...box.querySelectorAll('.conv-l1 .conv-est')], est2 = [...box.querySelectorAll('.conv-l2 .conv-est')];
  const roda = () => {
    const r = box.getBoundingClientRect();
    const p = reduz ? 1 : clamp((innerHeight * .8 - r.top) / (innerHeight * .75));
    const pb = clamp(p * 1.1);
    a.style.strokeDashoffset = la * (1 - p);
    b.style.strokeDashoffset = lb * (1 - pb);
    est1.forEach(e => e.classList.toggle('on', p * la >= +e.dataset.x));
    est2.forEach(e => e.classList.toggle('on', pb * lb >= +e.dataset.x));
    box.classList.toggle('vivo', p > .05);
    box.classList.toggle('junto', p > .92);
    const rs = sec.getBoundingClientRect();
    if (!reduz) bg.style.transform = `translate3d(0,${(rs.top * -.12).toFixed(1)}px,0)`;
  };
  addEventListener('scroll', roda, { passive: true }); roda();
})();

/* ---------------- Tradutor de financês ---------------- */
(() => {
  const T = [
    ['Documento preliminar de enquadramento da proposta de crédito, contendo a caracterização do proponente, do empreendimento e das fontes de recurso.',
     'É o cartão de visita do seu projeto. Antes do pedido de verdade, mostra ao banco quem você é, o que quer fazer e por que vai dar certo.'],
    ['Aptidão do proponente para honrar as obrigações assumidas, apurada com base no fluxo de caixa projetado do empreendimento.',
     'É a prova de que o projeto se paga. O banco quer ver que, depois do investimento, sobra dinheiro para pagar as parcelas.'],
    ['Bem móvel ou imóvel vinculado à operação mediante hipoteca, alienação fiduciária ou penhor, em favor da instituição credora.',
     'É um bem seu, como um imóvel ou uma máquina, que fica reservado como segurança para o banco enquanto você paga.'],
    ['Período compreendido entre a contratação e o vencimento da primeira parcela de amortização do principal.',
     'É o tempo que você ganha para o projeto começar a dar resultado antes de pagar as parcelas cheias.'],
    ['Recursos previstos na Constituição Federal para financiamento do setor produtivo regional, operados por instituições financeiras autorizadas.',
     'É dinheiro reservado para desenvolver uma região. No Centro-Oeste é o FCO, com condições que costumam ser melhores que as de mercado.'],
    ['Exigência técnica estabelecida no ato de licenciamento, cujo cumprimento é condição para a validade da licença ambiental.',
     'São as tarefas que o órgão ambiental pede em troca da licença. Se ficarem pendentes, o recurso pode travar.']
  ];
  const banco = $('#tradBanco'), claro = $('#tradClaro'), bts = $$('.termo');
  let tm;
  const mostra = (i) => {
    bts.forEach((b, k) => { b.classList.toggle('ativo', k === i); b.setAttribute('aria-selected', k === i); });
    banco.textContent = T[i][0];
    clearTimeout(tm);
    const txt = T[i][1];
    if (reduz) { claro.textContent = txt; return; }
    let n = 0;
    const escreve = () => {
      claro.innerHTML = txt.slice(0, n) + '<span class="cursor"></span>';
      if (n++ < txt.length) tm = setTimeout(escreve, 16);
      else tm = setTimeout(() => { claro.textContent = txt; }, 1200);
    };
    escreve();
  };
  bts.forEach((b, i) => b.addEventListener('click', () => mostra(i)));
  let iniciou = false;
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !iniciou) { iniciou = true; mostra(0); } }, { threshold: .3 }).observe($('.trad-grade'));
  banco.textContent = T[0][0];
})();

/* ---------------- Dúvidas (stickers) ---------------- */
$$('.sticker:not(form)').forEach(s => s.addEventListener('click', () => {
  s.setAttribute('aria-expanded', s.getAttribute('aria-expanded') !== 'true');
}));
let perguntaLivre = '';
$('#perguntaForm').addEventListener('submit', e => {
  e.preventDefault();
  perguntaLivre = $('#perguntaTxt').value.trim();
  if (!perguntaLivre) return;
  abrirForm();
});

/* ---------------- Contadores ---------------- */
const ioN = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target, alvo = +el.dataset.conta, t0 = performance.now();
  const passo = t => { const p = clamp((t - t0) / 1400); el.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(passo); };
  requestAnimationFrame(passo); ioN.unobserve(el);
}), { threshold: .6 });
$$('[data-conta]').forEach(el => ioN.observe(el));

/* ================= FORMULÁRIO: CARTA CONSULTA ================= */
const cc = $('#cc'), form = $('#ccForm'), passos = $$('.cc-passo'), prog = $('#ccProg'), passoTxt = $('#ccPassoTxt');
const bVoltar = $('#ccVoltar'), bAvancar = $('#ccAvancar'), bEnviar = $('#ccEnviar'), erro = $('#ccErro');
const ok = $('#ccOk'), carimbo = $('#carimbo'), docAss = $('#docAss');
const OBJ = {
  'Empresa': ['Capital de giro', 'Ampliação ou obra', 'Máquinas e equipamentos', 'Energia solar', 'Renegociar dívidas', 'Abrir uma nova unidade'],
  'Produtor rural': ['Custeio da safra', 'Máquinas e implementos', 'Benfeitorias na propriedade', 'Energia solar', 'Regularização ambiental'],
  'Setor imobiliário': ['Crédito com imóvel em garantia', 'Financiar obra ou empreendimento', 'Regularização ambiental', 'Capital de giro'],
  'Pessoa física com projeto': ['Abrir meu negócio', 'Energia solar', 'Crédito com imóvel em garantia', 'Ainda estou definindo']
};
const VALORES = ['Até R$ 100 mil', 'R$ 100 mil a R$ 300 mil', 'R$ 300 mil a R$ 1 milhão', 'R$ 1 milhão a R$ 5 milhões', 'R$ 5 milhões a R$ 20 milhões', 'Acima de R$ 20 milhões'];
let passo = 1, linhaEscolhida = '', ultimoFoco = null, msgFinal = '';

// pilha do valor
const pilha = $('#valorPilha');
pilha.innerHTML = Array.from({ length: 24 }, (_, i) => `<i style="height:${8 + Math.pow(i / 23, 1.6) * 92}%"></i>`).join('');
const barras = $$('i', pilha);

// escrever no documento
const escreveDoc = (campo, texto) => {
  const dd = $(`[data-doc="${campo}"]`);
  if (!dd || dd.dataset.v === texto) return;
  dd.dataset.v = texto; dd.textContent = ''; dd.classList.remove('escreveu');
  if (!texto) return;
  if (reduz) { dd.textContent = texto; return; }
  let n = 0;
  const id = setInterval(() => { dd.textContent = texto.slice(0, ++n); if (n >= texto.length) { clearInterval(id); dd.classList.add('escreveu'); } }, 18);
};

const montaObjetivos = (perfil) => {
  $('#opObjetivo').innerHTML = (OBJ[perfil] || []).map(o =>
    `<label class="chip"><input type="checkbox" name="objetivo" value="${o}"><span>${o}</span></label>`).join('');
};

const atualizaValor = () => {
  const v = +$('#valor').value;
  $('#valorOut').textContent = VALORES[v];
  const ate = Math.round((v + 1) / 6 * barras.length);
  barras.forEach((b, i) => b.classList.toggle('on', i < ate));
  escreveDoc('valor', VALORES[v]);
};
$('#valor').addEventListener('input', atualizaValor);

form.addEventListener('change', e => {
  const el = e.target;
  if (el.name === 'perfil') {
    escreveDoc('perfil', el.value);
    montaObjetivos(el.value); escreveDoc('objetivo', '');
    erro.textContent = '';
    setTimeout(() => { if (passo === 1) vaiPara(2); }, 450);
  }
  if (el.name === 'objetivo') escreveDoc('objetivo', $$('input[name=objetivo]:checked').map(i => i.value).join(', '));
  if (el.name === 'garantia') escreveDoc('garantia', el.value);
  if (el.name === 'prazo') escreveDoc('prazo', el.value);
  erro.textContent = '';
});

// máscara de telefone + assinatura ao vivo
const tel = form.elements.whats;
tel.addEventListener('input', () => {
  let d = tel.value.replace(/\D/g, '').slice(0, 11);
  tel.value = d.length > 10 ? d.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3')
    : d.length > 6 ? d.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3')
    : d.length > 2 ? d.replace(/(\d{2})(\d{0,5})/, '($1) $2') : d;
});
form.elements.nome.addEventListener('input', e => { docAss.textContent = e.target.value; });
form.elements.cidade.addEventListener('change', e => escreveDoc('cidade', e.target.value.trim()));

const valida = (n) => {
  const f = form.elements;
  if (n === 1 && !form.querySelector('[name=perfil]:checked')) return 'Escolha uma opção para continuar.';
  if (n === 2 && !form.querySelector('[name=objetivo]:checked')) return 'Marque pelo menos um objetivo.';
  if (n === 4) {
    if (!form.querySelector('[name=garantia]:checked')) return 'Escolha uma opção de garantia, mesmo que seja "Ainda não sei".';
    if (!form.querySelector('[name=prazo]:checked')) return 'Diga quando você precisa do recurso.';
  }
  if (n === 5) {
    $$('.campo input').forEach(i => i.classList.remove('erro'));
    if (f.nome.value.trim().length < 2) { f.nome.classList.add('erro'); f.nome.focus(); return 'Digite seu nome.'; }
    const d = f.whats.value.replace(/\D/g, '');
    if (d.length < 10) { f.whats.classList.add('erro'); f.whats.focus(); return 'Digite o WhatsApp com DDD, só números.'; }
    if (f.cidade.value.trim().length < 2) { f.cidade.classList.add('erro'); f.cidade.focus(); return 'Informe sua cidade e estado.'; }
  }
  return '';
};

function vaiPara(n) {
  const volta = n < passo;
  passo = n;
  passos.forEach(p => {
    const on = +p.dataset.passo === n;
    p.classList.toggle('ativo', on); p.classList.toggle('volta', on && volta);
  });
  prog.style.width = (n / 5 * 100) + '%';
  passoTxt.textContent = `Pergunta ${n} de 5`;
  bVoltar.classList.toggle('visivel', n > 1);
  bAvancar.hidden = n === 5; bEnviar.hidden = n !== 5;
  erro.textContent = '';
  if (n === 3) atualizaValor();
  const foco = passos[n - 1].querySelector('input');
  if (foco && !mobile()) setTimeout(() => foco.focus({ preventScroll: true }), 80);
}

bAvancar.addEventListener('click', () => {
  const m = valida(passo); if (m) { erro.textContent = m; return; }
  vaiPara(passo + 1);
});
bVoltar.addEventListener('click', () => vaiPara(passo - 1));
form.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
    e.preventDefault();
    if (passo < 5) bAvancar.click(); else form.requestSubmit();
  }
});

const montaMensagem = () => {
  const f = form.elements, pega = n => (form.querySelector(`[name=${n}]:checked`) || {}).value || '';
  const linhas = [
    'Olá, Barros Brasil! Montei minha Carta Consulta pelo site.',
    '',
    `*Nome:* ${f.nome.value.trim()}`,
    `*WhatsApp:* ${f.whats.value}`,
    `*Cidade:* ${f.cidade.value.trim()}`,
    f.empresa.value.trim() ? `*Empresa ou propriedade:* ${f.empresa.value.trim()}` : null,
    `*Perfil:* ${pega('perfil')}`,
    `*Objetivo:* ${$$('input[name=objetivo]:checked').map(i => i.value).join(', ')}`,
    `*Valor estimado:* ${VALORES[+f.valor.value]}`,
    `*Garantia:* ${pega('garantia')}`,
    `*Prazo:* ${pega('prazo')}`,
    linhaEscolhida ? `*Linha de interesse:* ${linhaEscolhida}` : null,
    perguntaLivre ? `*Minha pergunta:* ${perguntaLivre}` : null
  ].filter(l => l !== null);
  return linhas.join('\n');
};
const abreZap = () => window.open(`https://wa.me/${WHATS}?text=${encodeURIComponent(msgFinal)}`, '_blank', 'noopener');

form.addEventListener('submit', e => {
  e.preventDefault();
  const m = valida(5); if (m) { erro.textContent = m; return; }
  escreveDoc('cidade', form.elements.cidade.value.trim());
  msgFinal = montaMensagem();
  abreZap(); // abre já no clique, para não ser bloqueado pelo navegador
  bEnviar.disabled = true;
  if (mobile()) cc.classList.add('ver-doc');
  setTimeout(() => carimbo.classList.add('bate'), mobile() ? 350 : 50);
  setTimeout(() => {
    cc.classList.remove('ver-doc');
    form.hidden = true; ok.hidden = false;
    passoTxt.textContent = 'Concluído'; prog.style.width = '100%';
    $('#okZap').focus({ preventScroll: true });
  }, reduz ? 200 : 1500);
});

$('#okZap').addEventListener('click', abreZap);
$('#okRefazer').addEventListener('click', () => reiniciar(true));

function reiniciar(manterAberto) {
  form.reset(); form.hidden = false; ok.hidden = true; bEnviar.disabled = false;
  carimbo.classList.remove('bate'); docAss.textContent = '';
  $$('[data-doc]').forEach(dd => { dd.textContent = ''; dd.dataset.v = ''; });
  $('#opObjetivo').innerHTML = '';
  $('#docNum').textContent = String(Math.floor(1000 + Math.random() * 9000));
  if (linhaEscolhida) escreveDoc('linha', linhaEscolhida); else escreveDoc('linha', 'A definir com o especialista');
  // reinicia animação do check
  const svg = $('.ok-check'); svg.replaceWith(svg.cloneNode(true));
  vaiPara(1);
  if (manterAberto) passos[0].querySelector('input').focus();
}

function abrirForm(linha) {
  if (linha) linhaEscolhida = linha;
  ultimoFoco = document.activeElement;
  cc.hidden = false; document.body.style.overflow = 'hidden';
  reiniciar(false);
  setTimeout(() => passos[0].querySelector('input').focus({ preventScroll: true }), 120);
}
function fecharForm() {
  cc.hidden = true; cc.classList.remove('ver-doc'); document.body.style.overflow = '';
  linhaEscolhida = ''; perguntaLivre = '';
  if (ultimoFoco) ultimoFoco.focus({ preventScroll: true });
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-abrir-form]');
  if (b) { e.preventDefault(); abrirForm(b.dataset.linha); }
  if (e.target.closest('[data-fechar]')) fecharForm();
});
$('#ccVerDoc').addEventListener('click', () => cc.classList.add('ver-doc'));
$('.cc-doc').addEventListener('click', () => { if (!bEnviar.disabled) cc.classList.remove('ver-doc'); });
document.addEventListener('keydown', e => {
  if (cc.hidden) return;
  if (e.key === 'Escape') { if (cc.classList.contains('ver-doc')) cc.classList.remove('ver-doc'); else fecharForm(); }
  if (e.key === 'Tab') { // mantém o foco dentro do formulário
    const foc = $$('button:not([hidden]):not([disabled]), input, textarea', $('.cc-caixa')).filter(el => el.offsetParent !== null || el.type === 'radio' || el.type === 'checkbox');
    if (!foc.length) return;
    const pri = foc[0], ult = foc[foc.length - 1];
    if (e.shiftKey && document.activeElement === pri) { e.preventDefault(); ult.focus(); }
    else if (!e.shiftKey && document.activeElement === ult) { e.preventDefault(); pri.focus(); }
  }
});
})();
