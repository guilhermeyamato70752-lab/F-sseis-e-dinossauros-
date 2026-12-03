// app.js — comportamento comum a todas as páginas (Atividade 4)
// Regra do projeto: o ESTADO fica em atributos (aria-expanded, aria-pressed,
// data-tema, hidden) e o VISUAL fica no CSS. Aqui o JS só troca atributos.

const raiz = document.documentElement;

/* ---------- 1) Menu: aria-expanded + hidden ---------- */

const btnMenu = document.querySelector('#btn-menu');
const menu = document.querySelector('#menu');

function definirMenu(aberto) {
  btnMenu.setAttribute('aria-expanded', String(aberto));
  menu.toggleAttribute('hidden', !aberto);
}

if (btnMenu && menu) {
  // o botão nasce com "hidden" no HTML: sem JavaScript o menu fica sempre visível
  btnMenu.removeAttribute('hidden');
  definirMenu(false);

  btnMenu.addEventListener('click', () => {
    const aberto = btnMenu.getAttribute('aria-expanded') === 'true';
    definirMenu(!aberto);
  });

  // Esc fecha o menu e devolve o foco ao botão
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && btnMenu.getAttribute('aria-expanded') === 'true') {
      definirMenu(false);
      btnMenu.focus();
    }
  });

  // ao escolher um link, o menu fecha (no celular)
  menu.addEventListener('click', (evento) => {
    if (evento.target.closest('a')) definirMenu(false);
  });
}

/* ---------- 2) Tema: data-tema no <html> + localStorage ---------- */

const btnTema = document.querySelector('#btn-tema');

function lerTemaSalvo() {
  try {
    const salvo = localStorage.getItem('paleomundo:tema');
    if (salvo === 'claro' || salvo === 'escuro') return salvo;
  } catch {
    // localStorage bloqueado: segue com o padrão
  }
  // sem escolha salva, respeita a preferência do sistema operacional
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
}

function aplicarTema(tema, salvar = true) {
  raiz.dataset.tema = tema; // grava data-tema no <html>: o CSS troca as variáveis
  if (btnTema) {
    btnTema.setAttribute('aria-pressed', String(tema === 'escuro'));
    btnTema.querySelector('[data-icone]').textContent = tema === 'escuro' ? '☀️' : '🌙';
  }
  if (salvar) {
    try {
      localStorage.setItem('paleomundo:tema', tema);
    } catch {
      // sem armazenamento: o tema vale só nesta visita
    }
  }
}

aplicarTema(lerTemaSalvo(), false);

btnTema?.addEventListener('click', () => {
  aplicarTema(raiz.dataset.tema === 'escuro' ? 'claro' : 'escuro');
});
