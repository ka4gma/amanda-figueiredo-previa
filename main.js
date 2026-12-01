(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- WhatsApp: mensagem conforme o momento ---------- */
  const NUMERO = '5511999467251';
  const MOMENTOS = {
    engravidar: { rotulo: 'Agendar sobre fertilidade', frase: 'estou tentando engravidar' },
    fiv: { rotulo: 'Agendar sobre FIV', frase: 'estou em tratamento de FIV' },
    gestacao: { rotulo: 'Agendar sobre gestação', frase: 'estou grávida' },
    posparto: { rotulo: 'Agendar sobre o pós-parto', frase: 'estou no pós-parto' },
    sop: { rotulo: 'Agendar sobre SOP/SOMP', frase: 'quero acompanhamento para SOP/SOMP' },
    endometriose: { rotulo: 'Agendar sobre endometriose', frase: 'quero acompanhamento para endometriose' },
    lipedema: { rotulo: 'Agendar sobre lipedema', frase: 'quero acompanhamento para lipedema' }
  };

  const mensagem = (chave) => {
    const m = MOMENTOS[chave];
    const texto = m
      ? `Olá, ${m.frase} e gostaria de agendar uma consulta com a Dra. Amanda Figueiredo.`
      : 'Olá, gostaria de agendar uma consulta com a Dra. Amanda Figueiredo.';
    return `https://wa.me/${NUMERO}?text=${encodeURIComponent(texto)}`;
  };

  const seletores = $$('[data-seletor]');

  // A escolha vale para os dois seletores e para o botão do topo.
  const escolher = (chave) => {
    if (!MOMENTOS[chave]) return;
    seletores.forEach((form) => {
      const input = $(`input[value="${chave}"]`, form);
      if (input) input.checked = true;
      $('[data-rotulo]', form).textContent = MOMENTOS[chave].rotulo;
      $('[data-nota]', form).textContent = `Mensagem pronta: “${MOMENTOS[chave].frase}”.`;
      $('[data-wa-seletor]', form).href = mensagem(chave);
    });
    $$('[data-wa]').forEach((a) => { a.href = mensagem(chave); });
  };

  seletores.forEach((form) => {
    form.addEventListener('change', (e) => escolher(e.target.value));
    form.addEventListener('submit', (e) => e.preventDefault());
  });
  $$('[data-assunto]').forEach((a) => a.addEventListener('click', () => escolher(a.dataset.assunto)));

  /* ---------- Topo: cor acompanha a seção sob ele ---------- */
  const topo = $('.topo');
  const blocos = $$('main > section, .rodape');
  const fases = $('.fases');
  let pendente = false;

  const pintarTopo = () => {
    pendente = false;
    topo.classList.toggle('rolou', window.scrollY > 12);
    const linha = topo.offsetHeight + 1;
    const atual = blocos.find((b) => {
      const r = b.getBoundingClientRect();
      return r.top <= linha && r.bottom > linha;
    });
    if (!atual) return;
    let tom = atual.dataset.tom;
    if (atual === fases && fases.dataset.fase !== 'fertilidade') tom = fases.dataset.fase;
    topo.dataset.tom = tom;
  };
  const agendarPintura = () => {
    if (pendente) return;
    pendente = true;
    requestAnimationFrame(() => { marcarFase(); pintarTopo(); });
  };

  /* ---------- Fases: a luz muda conforme a fase em leitura ---------- */
  const artigos = $$('.fase');
  const indice = $$('.fases__indice a');

  const marcarFase = () => {
    const meio = window.innerHeight * 0.55;
    let chave = artigos[0].dataset.chave;
    artigos.forEach((a) => {
      if (a.getBoundingClientRect().top <= meio) chave = a.dataset.chave;
    });
    if (fases.dataset.fase === chave) return;
    fases.dataset.fase = chave;
    indice.forEach((l) => {
      if (l.dataset.alvo === chave) l.setAttribute('aria-current', 'true');
      else l.removeAttribute('aria-current');
    });
  };

  window.addEventListener('scroll', agendarPintura, { passive: true });
  window.addEventListener('resize', agendarPintura);
  marcarFase();
  pintarTopo();

  /* ---------- Navegação: link ativo ---------- */
  const navLinks = $$('.nav a');
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((itens) => {
      itens.forEach((it) => {
        if (!it.isIntersecting) return;
        navLinks.forEach((l) => {
          if (l.getAttribute('href') === `#${it.target.id}`) l.setAttribute('aria-current', 'true');
          else l.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach((s) => spy.observe(s));
  }

  /* ---------- Menu ---------- */
  const botaoMenu = $('.menu-btn');
  const menu = $('#menu');
  const fora = [$('main'), $('.rodape'), $('.marca')];

  const alternarMenu = (abrir) => {
    botaoMenu.setAttribute('aria-expanded', String(abrir));
    $('.menu-btn__txt').textContent = abrir ? 'Fechar' : 'Menu';
    menu.hidden = !abrir;
    document.body.classList.toggle('menu-aberto', abrir);
    fora.forEach((el) => { el.inert = abrir; });
    if (abrir) $('a', menu).focus();
  };
  botaoMenu.addEventListener('click', () => alternarMenu(menu.hidden));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) alternarMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) { alternarMenu(false); botaoMenu.focus(); }
  });
  window.matchMedia('(min-width: 1181px)').addEventListener('change', (e) => {
    if (e.matches && !menu.hidden) alternarMenu(false);
  });

  /* ---------- Consulta: presencial ou online ---------- */
  const textosModo = $$('[data-modo]');
  $$('input[name="modo"]').forEach((r) => r.addEventListener('change', () => {
    textosModo.forEach((p) => { p.hidden = p.dataset.modo !== r.value; });
  }));

  /* ---------- Galeria: setas e arraste ---------- */
  const galeria = $('[data-galeria]');
  const setas = $$('[data-rolar]');
  const passo = () => galeria.children[1].offsetWidth + parseFloat(getComputedStyle(galeria).columnGap || 0);
  const estadoSetas = () => {
    const fim = galeria.scrollWidth - galeria.clientWidth - 4;
    setas[0].disabled = galeria.scrollLeft <= 4;
    setas[1].disabled = galeria.scrollLeft >= fim;
  };
  setas.forEach((b) => b.addEventListener('click', () => {
    galeria.scrollBy({ left: Number(b.dataset.rolar) * passo(), behavior: semMovimento.matches ? 'auto' : 'smooth' });
  }));
  galeria.addEventListener('scroll', estadoSetas, { passive: true });
  window.addEventListener('resize', estadoSetas);
  estadoSetas();

  let inicioX = null;
  let inicioRolagem = 0;
  galeria.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    inicioX = e.clientX;
    inicioRolagem = galeria.scrollLeft;
    galeria.classList.add('arrastando');
    galeria.setPointerCapture(e.pointerId);
  });
  galeria.addEventListener('pointermove', (e) => {
    if (inicioX === null) return;
    galeria.scrollLeft = inicioRolagem - (e.clientX - inicioX);
  });
  const soltar = () => { inicioX = null; galeria.classList.remove('arrastando'); };
  galeria.addEventListener('pointerup', soltar);
  galeria.addEventListener('pointercancel', soltar);

  /* ---------- Revelação das fotografias ---------- */
  if (!semMovimento.matches && 'IntersectionObserver' in window) {
    const ver = new IntersectionObserver((itens) => {
      itens.forEach((it) => {
        if (!it.isIntersecting) return;
        it.target.classList.remove('espera');
        ver.unobserve(it.target);
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    $$('.revela').forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add('espera');
      ver.observe(el);
    });
  }
})();
