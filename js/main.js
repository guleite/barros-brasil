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
    // horizonte
    const gh = ctx.createLinearGradient(vx - w * .7, 0, vx + w * .7, 0);
    gh.addColorStop(0, 'rgba(221,179,106,0)'); gh.addColorStop(.5, `rgba(221,179,106,${.55 * ease})`); gh.addColorStop(1, 'rgba(221,179,106,0)');
    ctx.strokeStyle = gh; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(vx - w * .7 * ease, hz); ctx.lineTo(vx + w * .7 * ease, hz); ctx.stroke();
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

/* ---------------- Mapa de linhas ---------------- */
const LINHAS = [
  { id: 'FCO Empresarial', perfis: ['empresa'], tag: 'Empresas no Centro-Oeste', img: 'fco-empresarial',
    para: 'Investimento para empresas instaladas no Centro-Oeste, com recursos do fundo constitucional da região.',
    serve: ['Obras e reformas ligadas à atividade', 'Máquinas e equipamentos', 'Capital de giro associado ao investimento'],
    quem: ['Empresas de todos os portes em GO, MT, MS e DF', 'Projetos com viabilidade demonstrada'] },
  { id: 'FCO Rural', perfis: ['rural'], tag: 'Produtores rurais', img: 'fco-rural',
    para: 'Crédito do fundo constitucional para investir e custear a produção no campo.',
    serve: ['Custeio e investimento na produção', 'Máquinas, implementos e benfeitorias', 'Energia solar e irrigação'],
    quem: ['Produtores e cooperativas do Centro-Oeste', 'Propriedades com a situação ambiental em dia'] },
  { id: 'Pronampe', perfis: ['empresa'], tag: 'Micro e pequenas empresas', img: 'pronampe',
    para: 'Programa do governo para micro e pequenas empresas, com mais prazo e juros menores.',
    serve: ['Capital de giro', 'Investimentos no negócio', 'Fôlego para atravessar a sazonalidade'],
    quem: ['Microempresas e empresas de pequeno porte', 'Negócios com faturamento comprovado'] },
  { id: 'ProCred 360', perfis: ['empresa'], tag: 'MEI e microempresas', img: 'procred',
    para: 'Linha voltada a microempreendedores com faturamento anual de até R$ 360 mil.',
    serve: ['Capital de giro', 'Pequenos investimentos', 'Organização do caixa'],
    quem: ['Microempreendedores individuais', 'Microempresas com faturamento de até R$ 360 mil por ano'] },
  { id: 'Desenrola Empresas', perfis: ['empresa'], tag: 'Renegociação de dívidas', img: 'desenrola',
    para: 'Renegociação de dívidas de pequenos negócios para recuperar o fôlego do caixa.',
    serve: ['Renegociar dívidas em atraso', 'Reorganizar o fluxo de caixa', 'Voltar a ter acesso ao crédito'],
    quem: ['Pequenos negócios com dívidas bancárias', 'Empresas que querem regularizar o cadastro'] },
  { id: 'Crédito com garantia de imóvel', perfis: ['imobiliario', 'empresa'], tag: 'Setor imobiliário', img: 'garantia-imovel',
    para: 'O imóvel entra como garantia e abre acesso a prazos maiores e taxas menores.',
    serve: ['Capital para o negócio', 'Troca de dívidas caras por uma mais barata', 'Novos projetos e investimentos'],
    quem: ['Proprietários de imóveis residenciais ou comerciais', 'Empresas e pessoas com objetivo definido'] },
  { id: 'Obras e empreendimentos', perfis: ['imobiliario'], tag: 'Setor imobiliário', img: 'empreendimento',
    para: 'Estruturação do financiamento de obras, galpões e empreendimentos.',
    serve: ['Construção e ampliação', 'Galpões e estruturas da atividade', 'Empreendimentos com fluxo de vendas'],
    quem: ['Construtoras e incorporadoras', 'Empresas que precisam ampliar a estrutura'] },
  { id: 'Energia fotovoltaica', perfis: ['empresa', 'rural'], tag: 'Empresas e propriedades rurais', img: 'solar',
    para: 'Financie a usina solar e pague com a economia na conta de energia.',
    serve: ['Usinas solares em empresas', 'Energia para irrigação e galpões rurais', 'Redução do custo fixo de energia'],
    quem: ['Empresas com conta de energia alta', 'Produtores rurais e agroindústrias'] },
  { id: 'Licenciamento ambiental', perfis: ['ambiental', 'rural', 'empresa', 'imobiliario'], tag: 'Serviço', img: 'ambiental',
    para: 'Exigência para liberar o recurso. Conduzimos junto com o crédito, desde o começo.',
    serve: ['Diagnóstico da atividade', 'Pedido e acompanhamento da licença', 'Atendimento às condicionantes'],
    quem: ['Empresas e propriedades que vão financiar', 'Quem precisa regularizar a atividade'] },
  { id: 'Carta Consulta e viabilidade', perfis: ['empresa', 'rural', 'imobiliario'], tag: 'Serviço', img: 'carta-consulta',
    para: 'A etapa que vem antes do crédito e decide se o projeto sai do papel.',
    serve: ['Análise prévia de viabilidade', 'Carta Consulta e projeto', 'Organização dos documentos'],
    quem: ['Todo projeto que vai ao banco', 'Quem levou um não e quer entender o porquê'] }
];
const mapa = $('#mapa'), cursorFoto = $('#cursorFoto'), cursorImg = $('img', cursorFoto);
mapa.innerHTML = LINHAS.map((l, i) => `
  <li class="linha" data-perfis="${l.perfis.join(' ')}" data-img="img/${l.img}.jpg">
    <button class="linha-cab" aria-expanded="false" aria-controls="ld${i}">
      <span class="linha-nome">${l.id}</span>
      <span class="linha-para"><span class="linha-tag">${l.tag}</span>${l.para}</span>
      <span class="linha-mais" aria-hidden="true"></span>
    </button>
    <div class="linha-corpo" id="ld${i}"><div>
      <div class="linha-det">
        <img src="img/${l.img}.jpg" alt="" loading="lazy">
        <div><h4>Para que serve</h4><ul>${l.serve.map(s => `<li>${s}</li>`).join('')}</ul></div>
        <div><h4>Quem pode pedir</h4><ul>${l.quem.map(s => `<li>${s}</li>`).join('')}</ul>
          <button class="btn btn-ocre" data-abrir-form data-linha="${l.id}">Quero esta linha</button></div>
      </div>
    </div></div>
  </li>`).join('');

$$('.linha').forEach(li => {
  const cab = $('.linha-cab', li);
  cab.addEventListener('click', () => {
    const abre = !li.classList.contains('aberta');
    $$('.linha.aberta').forEach(o => { o.classList.remove('aberta'); $('.linha-cab', o).setAttribute('aria-expanded', false); });
    li.classList.toggle('aberta', abre); cab.setAttribute('aria-expanded', abre);
    if (abre) cursorFoto.classList.remove('on');
  });
  cab.addEventListener('mouseenter', () => {
    if (mobile() || li.classList.contains('aberta')) return;
    cursorImg.src = li.dataset.img; cursorFoto.classList.add('on');
  });
  cab.addEventListener('mouseleave', () => cursorFoto.classList.remove('on'));
});
addEventListener('pointermove', e => {
  if (!cursorFoto.classList.contains('on')) return;
  cursorFoto.style.left = e.clientX + 36 + 'px'; cursorFoto.style.top = e.clientY + 'px';
}, { passive: true });

function filtrar(f) {
  $$('.filtro').forEach(b => { const on = b.dataset.filtro === f; b.classList.toggle('ativo', on); b.setAttribute('aria-pressed', on); });
  $$('.linha').forEach(li => {
    const mostra = f === 'todas' || li.dataset.perfis.split(' ').includes(f);
    li.classList.toggle('oculta', !mostra);
    if (!mostra) li.classList.remove('aberta');
  });
}
$$('.filtro').forEach(b => b.addEventListener('click', () => filtrar(b.dataset.filtro)));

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
    const p = clamp(-r.top / (sec.offsetHeight - innerHeight));
    const dist = trilho.scrollWidth - innerWidth;
    trilho.style.transform = `translate3d(${-p * dist}px,0,0)`;
    const lim = p * dist + innerWidth * .5;
    fillL.style.transform = `scaleX(${clamp(lim / trilho.scrollWidth)})`;
    etapas.forEach(e => e.classList.toggle('chegou', e.offsetLeft < lim));
  };
  addEventListener('scroll', roda, { passive: true }); addEventListener('resize', roda); roda();
})();

/* ---------------- Crédito + ambiental convergem ---------------- */
(() => {
  const box = $('#convergem'), a = $('.conv-a'), b = $('.conv-b'), bg = $('.ambiental-bg img'), sec = $('#ambiental');
  const la = a.getTotalLength(), lb = b.getTotalLength();
  a.style.strokeDasharray = la; b.style.strokeDasharray = lb;
  const roda = () => {
    const r = box.getBoundingClientRect();
    const p = reduz ? 1 : clamp((innerHeight * .85 - r.top) / (innerHeight * .6));
    a.style.strokeDashoffset = la * (1 - p);
    b.style.strokeDashoffset = lb * (1 - clamp(p * 1.1));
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
