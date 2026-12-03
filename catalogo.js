// catalogo.js — Atividade 3 (catálogo dinâmico a partir de dados.json)
// + Atividade 4 (filtros por botões com data-*, <dialog> com src/alt dinâmicos)
// Os dados entram na página sempre por textContent, para evitar XSS.

const CHAVE_FAVORITOS = 'paleomundo:favoritos';

const lista = document.querySelector('#lista');
const filtros = document.querySelector('#filtros');
const contador = document.querySelector('#contador');
const resumo = document.querySelector('#resumo');
const erro = document.querySelector('#erro');
const vazio = document.querySelector('#vazio');
const modelo = document.querySelector('#tpl-dino');
const selectCategoria = document.querySelector('#categoria');
const filtrosPeriodo = document.querySelector('#filtros-periodo');
const dialogo = document.querySelector('#detalhe');

let dinossauros = [];
const favoritos = new Set(lerFavoritos());

/* ---------- localStorage (JSON) ---------- */

function lerFavoritos() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE_FAVORITOS) ?? '[]');
    // aceita só um array de números; qualquer outra coisa é ignorada
    return Array.isArray(salvo) ? salvo.filter(Number.isInteger) : [];
  } catch {
    // JSON corrompido ou localStorage bloqueado
    return [];
  }
}

function salvarFavoritos() {
  try {
    localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify([...favoritos]));
  } catch {
    // armazenamento cheio ou bloqueado: o catálogo segue funcionando
  }
}

/* ---------- carregamento ---------- */

async function carregar() {
  try {
    const resposta = await fetch('dados.json');
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    dinossauros = await resposta.json(); // texto JSON -> array de objetos
    preencherCategorias();
    mostrar();
  } catch (e) {
    mostrarErro(e);
  }
}

function mostrarErro(e) {
  contador.textContent = '';
  erro.hidden = false;
  erro.textContent =
    `Não foi possível carregar o catálogo (${e.message}). ` +
    'Verifique sua conexão e tente recarregar a página. ' +
    'Se estiver abrindo o arquivo direto do computador, use o Live Server do VS Code.';
}

function preencherCategorias() {
  const grupos = [...new Set(dinossauros.map((d) => d.grupo))].sort((a, b) =>
    a.localeCompare(b, 'pt-BR')
  );
  for (const grupo of grupos) {
    const opcao = document.createElement('option');
    opcao.value = grupo;
    opcao.textContent = grupo;
    selectCategoria.append(opcao);
  }
}

/* ---------- renderização ---------- */

const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

function criarCartao(d) {
  const cartao = modelo.content.firstElementChild.cloneNode(true);
  cartao.dataset.id = d.id;
  cartao.dataset.brasil = d.brasil; // usado pelo CSS (contorno dourado)
  cartao.dataset.periodo = normalizar(d.periodo); // "triassico" | "jurassico" | "cretaceo": cor da borda no CSS
  cartao.dataset.grupo = normalizar(d.grupo);

  cartao.querySelector('.nome').textContent = d.nome;
  cartao.querySelector('.cientifico em').textContent = d.nomeCientifico;
  cartao.querySelector('.grupo').textContent = d.grupo;
  cartao.querySelector('.periodo').textContent = d.periodo;
  cartao.querySelector('.brasil').hidden = !d.brasil;

  cartao.querySelector('.idade').textContent = `Idade: cerca de ${numero.format(d.idadeMa)} milhões de anos`;
  cartao.querySelector('.tamanho').textContent = `Comprimento: ${numero.format(d.comprimentoM)} m`;
  cartao.querySelector('.dieta').textContent = `Dieta: ${d.dieta}`;
  cartao.querySelector('.descoberta').textContent =
    `Descrito em ${d.descoberta.ano} · ${d.descoberta.local}, ${d.descoberta.pais}`;

  const listaTags = cartao.querySelector('.tags');
  for (const tag of d.tags) {
    const item = document.createElement('li');
    item.textContent = tag;
    listaTags.append(item);
  }

  const botao = cartao.querySelector('.fav');
  const fav = favoritos.has(d.id);
  botao.setAttribute('aria-pressed', String(fav));
  botao.textContent = fav ? '★ Favorito' : '☆ Favoritar';
  botao.setAttribute('aria-label', `${fav ? 'Remover dos favoritos' : 'Favoritar'}: ${d.nome}`);
  cartao.querySelector('.detalhes').setAttribute('aria-label', `Ver detalhes: ${d.nome}`);
  return cartao;
}

/* ---------- busca, filtro e ordenação ---------- */

// minúsculas e sem acento: "tiranossauro" encontra "Tiranossauro", "ave" acha "Arqueoptérix"...
function normalizar(texto) {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

const ordenacoes = {
  'nome': (a, b) => a.nome.localeCompare(b.nome, 'pt-BR'),
  'idade-desc': (a, b) => b.idadeMa - a.idadeMa,
  'idade-asc': (a, b) => a.idadeMa - b.idadeMa,
  'tamanho-desc': (a, b) => b.comprimentoM - a.comprimentoM,
  'tamanho-asc': (a, b) => a.comprimentoM - b.comprimentoM,
};

function textoBuscavel(d) {
  return normalizar(
    [d.nome, d.nomeCientifico, d.grupo, d.periodo, d.descoberta.local, d.descoberta.pais, ...d.tags].join(' ')
  );
}

function filtrar() {
  const dados = new FormData(filtros);
  const busca = normalizar(dados.get('busca').trim());
  const categoria = dados.get('categoria');
  const periodo = periodoAtivo();
  const ordem = ordenacoes[dados.get('ordem')] ?? ordenacoes.nome;

  return dinossauros
    .filter((d) => textoBuscavel(d).includes(busca))
    .filter((d) => !categoria || d.grupo === categoria)
    .filter((d) => periodo === 'todos' || normalizar(d.periodo) === periodo)
    .filter((d) => !dados.has('soBrasil') || d.brasil)
    .filter((d) => !dados.has('soFavoritos') || favoritos.has(d.id))
    .toSorted(ordem);
}

/* ---------- filtro por período: botões com data-periodo ---------- */

// o botão "diz" qual filtro representa (data-periodo); o JS só lê esse valor
function periodoAtivo() {
  return filtrosPeriodo.querySelector('button.ativo')?.dataset.periodo ?? 'todos';
}

function ativarPeriodo(botao) {
  for (const b of filtrosPeriodo.querySelectorAll('button[data-periodo]')) {
    const ativo = b === botao;
    b.classList.toggle('ativo', ativo);
    b.setAttribute('aria-pressed', String(ativo));
  }
}

/* ---------- <dialog> de detalhes ---------- */

function abrirDetalhes(d) {
  const img = dialogo.querySelector('img');
  img.setAttribute('src', d.foto);
  img.setAttribute('alt', d.fotoAlt);

  dialogo.querySelector('#detalhe-titulo').textContent = d.nome;
  dialogo.querySelector('#detalhe-cientifico').textContent = d.nomeCientifico;
  dialogo.querySelector('#d-grupo').textContent = d.grupo;
  dialogo.querySelector('#d-periodo').textContent = d.periodo;
  dialogo.querySelector('#d-idade').textContent = `cerca de ${numero.format(d.idadeMa)} milhões de anos`;
  dialogo.querySelector('#d-tamanho').textContent = `${numero.format(d.comprimentoM)} m`;
  dialogo.querySelector('#d-dieta').textContent = d.dieta;
  dialogo.querySelector('#d-descoberta').textContent =
    `${d.descoberta.ano} · ${d.descoberta.local}, ${d.descoberta.pais}`;
  dialogo.querySelector('#d-tags').textContent = d.tags.join(', ');

  dialogo.showModal(); // fundo escuro, foco preso e Esc para fechar
}

// clicar no fundo escuro (fora da caixa) também fecha
dialogo.addEventListener('click', (evento) => {
  const caixa = dialogo.getBoundingClientRect();
  const fora =
    evento.clientX < caixa.left || evento.clientX > caixa.right ||
    evento.clientY < caixa.top || evento.clientY > caixa.bottom;
  if (fora) dialogo.close();
});

/* ---------- resumo com reduce ---------- */

function atualizarResumo(visiveis) {
  if (visiveis.length === 0) {
    resumo.hidden = true;
    return;
  }
  const somaComprimento = visiveis.reduce((soma, d) => soma + d.comprimentoM, 0);
  const maior = visiveis.reduce((m, d) => (d.comprimentoM > m.comprimentoM ? d : m));
  const menor = visiveis.reduce((m, d) => (d.comprimentoM < m.comprimentoM ? d : m));
  const antigo = visiveis.reduce((m, d) => (d.idadeMa > m.idadeMa ? d : m));
  const qtdFavoritos = visiveis.reduce((n, d) => n + (favoritos.has(d.id) ? 1 : 0), 0);

  document.querySelector('#r-media').textContent = `${numero.format(somaComprimento / visiveis.length)} m`;
  document.querySelector('#r-maior').textContent = `${maior.nome} (${numero.format(maior.comprimentoM)} m)`;
  document.querySelector('#r-menor').textContent = `${menor.nome} (${numero.format(menor.comprimentoM)} m)`;
  document.querySelector('#r-antigo').textContent = `${antigo.nome} (${numero.format(antigo.idadeMa)} Ma)`;
  document.querySelector('#r-fav').textContent = String(qtdFavoritos);
  resumo.hidden = false;
}

function mostrar() {
  const visiveis = filtrar();

  lista.replaceChildren(...visiveis.map(criarCartao));
  vazio.hidden = visiveis.length > 0;
  atualizarResumo(visiveis);

  const total = dinossauros.length;
  contador.textContent =
    visiveis.length === 0
      ? `0 de ${total} dinossauros exibidos`
      : `${visiveis.length} de ${total} ${total === 1 ? 'dinossauro exibido' : 'dinossauros exibidos'}`;
}

/* ---------- eventos ---------- */

// um único ouvinte para todos os botões (delegação de eventos)
lista.addEventListener('click', (evento) => {
  const idDoCartao = () => Number(evento.target.closest('.cartao').dataset.id);

  if (evento.target.closest('.detalhes')) {
    abrirDetalhes(dinossauros.find((d) => d.id === idDoCartao()));
    return;
  }

  const botao = evento.target.closest('.fav');
  if (!botao) return;
  const id = idDoCartao();
  if (favoritos.has(id)) favoritos.delete(id);
  else favoritos.add(id);
  salvarFavoritos();
  mostrar();
  // devolve o foco ao botão do mesmo item (a lista foi redesenhada)
  lista.querySelector(`.cartao[data-id="${id}"] .fav`)?.focus();
});

// um único ouvinte para os botões de período (delegação de eventos)
filtrosPeriodo.addEventListener('click', (evento) => {
  const botao = evento.target.closest('button[data-periodo]');
  if (!botao) return;
  ativarPeriodo(botao);
  mostrar();
});

filtros.addEventListener('input', mostrar);
filtros.addEventListener('submit', (evento) => evento.preventDefault());
// o "reset" dispara antes de os campos voltarem ao valor inicial
filtros.addEventListener('reset', () => {
  ativarPeriodo(filtrosPeriodo.querySelector('button[data-periodo="todos"]'));
  setTimeout(mostrar);
});

carregar();
