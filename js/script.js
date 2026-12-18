'use strict';

// Aplicar a preferência antes da pintura evita um clarão ao recarregar no modo escuro.
const raiz = document.documentElement;
const chaveTema = 'gd-tema';
const reduzirMovimento = matchMedia('(prefers-reduced-motion: reduce)');
const movimentoDoSistema = () => reduzirMovimento.matches ? 'pausado' : 'ativo';
const movimentoAtivo = () => raiz.dataset.movimento === 'ativo';
raiz.dataset.movimento = movimentoDoSistema();
try {
  if (localStorage.getItem(chaveTema) === 'dark') raiz.dataset.theme = 'dark';
  const escolha = localStorage.getItem('gd-movimento');
  if (escolha === 'ativo' || escolha === 'pausado') raiz.dataset.movimento = escolha;
  if (movimentoAtivo() && !localStorage.getItem('gd-marca-vista')) {
    raiz.classList.add('primeira-visita');
    localStorage.setItem('gd-marca-vista', '1');
  }
} catch {
  // O navegador pode restringir o armazenamento em arquivos locais ou abas privadas.
}

function inicializarTema() {
  const botao = document.querySelector('.tema');
  const corNavegador = document.querySelector('meta[name="theme-color"]');

  function atualizar() {
    const escuro = raiz.dataset.theme === 'dark';
    const nome = escuro ? 'Ativar modo claro' : 'Ativar modo escuro';
    botao.setAttribute('aria-label', nome);
    botao.title = nome;
    corNavegador.content = getComputedStyle(raiz).getPropertyValue('--fundo').trim();
  }

  atualizar();
  botao.addEventListener('click', () => {
    raiz.dataset.theme = raiz.dataset.theme === 'dark' ? 'light' : 'dark';
    atualizar();
    try {
      localStorage.setItem(chaveTema, raiz.dataset.theme);
    } catch {
      // A troca vale para a página atual mesmo quando não é possível salvar.
    }
  });
}

function inicializarMenu() {
  const topo = document.querySelector('.topo');
  const botao = topo.querySelector('.alternar-menu');
  const menu = document.getElementById('menu');
  const icone = botao.querySelector('use');
  const aberto = () => botao.getAttribute('aria-expanded') === 'true';

  function exibir(estado) {
    botao.setAttribute('aria-expanded', String(estado));
    botao.setAttribute('aria-label', estado ? 'Fechar menu' : 'Abrir menu');
    icone.setAttribute('href', estado ? '#i-x' : '#i-menu');
  }

  botao.addEventListener('click', () => exibir(!aberto()));
  document.addEventListener('click', evento => {
    if (aberto() && !botao.contains(evento.target)) exibir(false);
  });
  document.addEventListener('focusin', evento => {
    if (aberto() && evento.target !== botao && !menu.contains(evento.target)) exibir(false);
  });
  document.addEventListener('keydown', evento => {
    if (evento.key === 'Escape' && aberto()) {
      exibir(false);
      botao.focus();
    }
  });
  matchMedia('(max-width: 1070px)').addEventListener('change', () => exibir(false));

  // A seção de objetivos não tem link próprio e não destaca o item de serviços.
  const secoes = Array.from(document.querySelectorAll('main > section'), secao => ({
    secao,
    link: menu.querySelector('a[href="#' + secao.id + '"]')
  }));
  let anterior;
  let pendente = false;

  function marcarAtual() {
    pendente = false;
    const limite = topo.offsetHeight + Math.min(innerHeight * 0.25, 180);
    const percurso = raiz.scrollHeight - innerHeight;
    const fim = scrollY >= percurso - 2;
    // A barra compartilha a atualização do menu e ignora o excesso de rolagem no celular.
    const progresso = percurso > 0 ? Math.min(1, Math.max(0, scrollY / percurso)) : 0;
    topo.style.setProperty('--leitura', progresso);
    let atual = secoes[0].link;
    for (const { link, secao } of secoes) {
      if (fim || secao.getBoundingClientRect().top <= limite) atual = link;
    }
    if (anterior === atual) return;
    menu.querySelector('[aria-current]')?.removeAttribute('aria-current');
    atual?.setAttribute('aria-current', 'location');
    anterior = atual;
  }

  function agendar() {
    if (pendente) return;
    pendente = true;
    requestAnimationFrame(marcarAtual);
  }

  window.addEventListener('scroll', agendar, { passive: true });
  window.addEventListener('resize', agendar);
  window.addEventListener('pageshow', agendar);
  marcarAtual();
}

function animarEntradas() {
  if (!('IntersectionObserver' in window)) return;

  const observador = new IntersectionObserver(entradas => {
    for (const entrada of entradas) {
      if (!entrada.isIntersecting) continue;
      const elemento = entrada.target;
      observador.unobserve(elemento);
      if (!movimentoAtivo()) continue;
      elemento.classList.add('entrando');
      elemento.addEventListener('animationend', () => elemento.classList.remove('entrando'), { once: true });
    }
  }, { rootMargin: '0px 0px -24px 0px' });

  document.querySelectorAll('[data-entrada]').forEach(elemento => observador.observe(elemento));
}

// Os nós mantêm suas posições de referência no SVG. As linhas e os pulsos
// usam sempre as mesmas coordenadas, inclusive durante a interação com o mouse.
function criarRede(svg) {
  const grupos = Array.from(svg.querySelectorAll('g'), (grupo, indice) => {
    const pontos = Array.from(grupo.querySelectorAll('circle'), (circulo, i) => ({
      circulo,
      x: circulo.cx.baseVal.value,
      y: circulo.cy.baseVal.value,
      fase: i * 2.4 + indice,
      velocidade: .62 + (i % 4) * .12
    }));
    function linha(classe) {
      const caminho = document.createElementNS(svg.namespaceURI, 'path');
      caminho.setAttribute('class', classe);
      caminho.setAttribute('pathLength', '100');
      grupo.append(caminho);
      return caminho;
    }
    return {
      pontos,
      trilha: grupo.dataset.trilha.split(' '),
      ramos: grupo.dataset.ramos.split('|').map(ramo => ramo.split(' ')),
      ligacoes: grupo.querySelector('.ligacoes'),
      sinais: [linha('pulso halo'), linha('pulso rastro'), linha('pulso')]
    };
  });

  const mouse = { x: 0, y: 0, forca: 0, dentro: false };
  const inicio = svg.closest('.inicio');
  inicio.addEventListener('pointermove', evento => {
    if (evento.pointerType !== 'mouse' || !movimentoAtivo()) return;
    const matriz = svg.getScreenCTM();
    if (!matriz) return;
    const ponto = new DOMPoint(evento.clientX, evento.clientY).matrixTransform(matriz.inverse());
    mouse.x = ponto.x;
    mouse.y = ponto.y;
    mouse.dentro = true;
  });
  inicio.addEventListener('pointerleave', () => { mouse.dentro = false; });

  return function desenhar(tempo) {
    mouse.forca += ((mouse.dentro ? 1 : 0) - mouse.forca) * .12;
    for (const grupo of grupos) {
      const posicoes = grupo.pontos.map(({ circulo, x, y, fase, velocidade }) => {
        const passo = tempo * velocidade + fase;
        const dx = mouse.x - x;
        const dy = mouse.y - y;
        const atracao = Math.max(0, 1 - Math.hypot(dx, dy) / 210) * .3 * mouse.forca;
        const cx = x + 19 * Math.sin(passo) + dx * atracao;
        const cy = y + 15 * Math.cos(passo * .83 + fase) + dy * atracao;
        circulo.cx.baseVal.value = cx;
        circulo.cy.baseVal.value = cy;
        return cx.toFixed(1) + ',' + cy.toFixed(1);
      });
      const caminho = indices => 'M' + indices.map(i => posicoes[i]).join(' ');
      const principal = caminho(grupo.trilha);
      grupo.ligacoes.setAttribute('d', principal + grupo.ramos.map(caminho).join(''));
      grupo.sinais.forEach(sinal => sinal.setAttribute('d', principal));
    }
  };
}

function animarApresentacao() {
  const inicio = document.querySelector('.inicio');
  const controle = inicio.querySelector('.movimento');
  const desenhar = criarRede(inicio.querySelector('.rede'));
  let quadro;
  let anterior = 0;
  let tempo = 0;
  let visivel = true;

  function animar(agora) {
    // Limita o trabalho da rede a 30 quadros por segundo.
    const intervalo = agora - anterior;
    if (intervalo >= 32) {
      tempo += Math.min(intervalo, 64) / 1000;
      anterior = agora;
      desenhar(tempo);
    }
    quadro = requestAnimationFrame(animar);
  }

  function atualizar() {
    const fora = !visivel || document.hidden;
    inicio.classList.toggle('fora-da-tela', fora);
    controle.querySelector('span').textContent = movimentoAtivo() ? 'Pausar animações' : 'Ativar animações';
    cancelAnimationFrame(quadro);
    if (!fora && movimentoAtivo()) quadro = requestAnimationFrame(animar);
  }

  function escolherMovimento(valor) {
    raiz.classList.remove('primeira-visita');
    raiz.classList.add('movimento-ajustado');
    raiz.dataset.movimento = valor;
    atualizar();
    try {
      if (valor === movimentoDoSistema()) localStorage.removeItem('gd-movimento');
      else localStorage.setItem('gd-movimento', valor);
    } catch {
      // A escolha continua válida nesta aba sem acesso ao armazenamento.
    }
  }

  desenhar(0);
  atualizar();
  controle.hidden = false;
  controle.addEventListener('click', () => escolherMovimento(movimentoAtivo() ? 'pausado' : 'ativo'));
  reduzirMovimento.addEventListener('change', () => escolherMovimento(movimentoDoSistema()));
  document.addEventListener('visibilitychange', atualizar);
  if ('IntersectionObserver' in window) {
    const observador = new IntersectionObserver(([entrada]) => {
      visivel = entrada.isIntersecting;
      atualizar();
    });
    observador.observe(inicio);
  }

  // Só o desenho acompanha o ponteiro. A área clicável fica parada durante a interação.
  document.querySelectorAll('.atalho').forEach(atalho => {
    atalho.addEventListener('pointermove', evento => {
      if (evento.pointerType !== 'mouse' || !movimentoAtivo()) return;
      const area = atalho.getBoundingClientRect();
      const x = (evento.clientX - area.left) / area.width - .5;
      const y = (evento.clientY - area.top) / area.height - .5;
      atalho.style.setProperty('--cursor-x', x * 24 + '%');
      atalho.style.setProperty('--cursor-y', y * 24 + '%');
    });
    atalho.addEventListener('pointerleave', () => {
      atalho.style.removeProperty('--cursor-x');
      atalho.style.removeProperty('--cursor-y');
    });
  });
}

function prepararOrcamentos() {
  const contato = document.getElementById('whatsapp').href;
  const inicio = 'Olá, Gabriel! Conheci seu trabalho pelo seu site e gostaria de solicitar um orçamento';

  document.querySelectorAll('[data-pedido], #orcamento-geral').forEach(link => {
    const pedido = link.dataset.pedido;
    const mensagem = pedido ? inicio + ' para ' + pedido + '.' : inicio + '.';
    link.href = contato + '?text=' + encodeURIComponent(mensagem);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    if (pedido) {
      const servico = link.closest('li').querySelector('h3').textContent;
      link.setAttribute('aria-label', 'Solicitar orçamento para ' + servico);
    }
  });
}

function prepararCopia() {
  const email = document.querySelector('#email .endereco');
  const botao = document.querySelector('.copiar');
  const aviso = document.querySelector('.aviso');
  let temporizador;

  botao.addEventListener('click', async () => {
    clearTimeout(temporizador);
    const endereco = email.textContent.trim();
    try {
      await navigator.clipboard.writeText(endereco);
    } catch {
      // Alternativa para contextos locais sem permissão de escrita na área de transferência.
      const selecao = window.getSelection();
      const intervalo = document.createRange();
      intervalo.selectNodeContents(email);
      selecao.removeAllRanges();
      selecao.addRange(intervalo);
      try {
        if (!document.execCommand('copy')) throw new Error();
      } catch {
        aviso.textContent = 'E-mail selecionado. Use a opção Copiar do seu dispositivo.';
        return;
      }
      selecao.removeAllRanges();
    }
    aviso.textContent = 'E-mail copiado!';
    temporizador = setTimeout(() => { aviso.textContent = ''; }, 3000);
  });
}

// A consulta acontece no próprio navegador, sem enviar ou armazenar dados.
function inicializarEscola() {
  const painel = document.querySelector('.escola');
  if (!painel) return;

  const filtros = painel.querySelector('.escola__filtros');
  const busca = filtros.querySelector('input');
  const turma = filtros.querySelector('select');
  const contador = painel.querySelector('.escola__contador');
  const vazio = painel.querySelector('.escola__sem-resultados');

  // Aceita buscas com ou sem acentos e letras maiúsculas.
  function normalizar(texto) {
    return texto.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  // A tabela é a única fonte dos dados, inclusive para as opções de turma.
  const alunos = Array.from(painel.querySelectorAll('.escola__lista tr'), linha => ({
    linha,
    nome: normalizar(linha.querySelector('.escola__nome').textContent),
    matricula: normalizar(linha.cells[1].textContent),
    turma: linha.cells[2].textContent.trim()
  }));
  const turmas = new Set(alunos.map(aluno => aluno.turma));
  turmas.forEach(nome => turma.add(new Option(nome, nome)));

  function filtrar() {
    const termo = normalizar(busca.value);
    let total = 0;
    let mudou = false;
    for (const aluno of alunos) {
      const corresponde = aluno.nome.includes(termo) || aluno.matricula.includes(termo);
      const pertence = !turma.value || aluno.turma === turma.value;
      const ocultar = !(corresponde && pertence);
      if (aluno.linha.hidden !== ocultar) mudou = true;
      aluno.linha.hidden = ocultar;
      if (!aluno.linha.hidden) total++;
    }
    contador.textContent = total === 1 ? '1 aluno' : `${total} alunos`;
    vazio.hidden = total !== 0;

    // Não reinicia as animações a cada tecla se o conjunto de resultados for o mesmo.
    if (!mudou || !movimentoAtivo() || !contador.animate) return;
    const linhas = painel.querySelectorAll('tbody:not([hidden]) tr:not([hidden])');
    [contador, ...linhas].forEach((elemento, indice) => {
      elemento.getAnimations().forEach(animacao => animacao.cancel());
      elemento.animate([
        { opacity: .45, transform: 'translateY(5px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 230, delay: Math.min(indice, 4) * 25, easing: 'ease-out', fill: 'backwards' });
    });
  }

  busca.addEventListener('input', filtrar);
  turma.addEventListener('change', filtrar);
  vazio.querySelector('button').addEventListener('click', () => {
    busca.value = '';
    turma.value = '';
    filtrar();
    busca.focus();
  });
  filtrar();
  filtros.hidden = false;
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('ano').textContent = new Date().getFullYear();
  inicializarTema();
  inicializarMenu();
  prepararOrcamentos();
  prepararCopia();
  inicializarEscola();
  animarApresentacao();
  animarEntradas();
});
