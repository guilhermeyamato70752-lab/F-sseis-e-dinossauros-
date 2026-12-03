// quiz.js — funcionalidade extra da Atividade 4: quiz de paleontologia
// Perguntas vêm de perguntas.json. O resultado de cada alternativa fica no
// atributo data-estado ("correta" | "errada") e o visual vem do CSS.

const CHAVE_RECORDE = 'paleomundo:quiz-recorde';

const areaQuiz = document.querySelector('#quiz');
const erroCarga = document.querySelector('#quiz-erro-carga');
const form = document.querySelector('#quiz-form');
const progresso = document.querySelector('#quiz-progresso');
const melhor = document.querySelector('#quiz-melhor');
const legenda = document.querySelector('#quiz-pergunta');
const opcoesBox = document.querySelector('#quiz-opcoes');
const erro = document.querySelector('#quiz-erro');
const btnResponder = document.querySelector('#quiz-responder');
const btnProxima = document.querySelector('#quiz-proxima');
const feedback = document.querySelector('#quiz-feedback');
const final = document.querySelector('#quiz-final');
const resultado = document.querySelector('#quiz-resultado');
const recordeTexto = document.querySelector('#quiz-recorde');
const btnReiniciar = document.querySelector('#quiz-reiniciar');

let perguntas = [];
let atual = 0;
let acertos = 0;
let respondida = false;

/* ---------- recorde no localStorage (JSON) ---------- */

function lerRecorde() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE_RECORDE) ?? 'null');
    return Number.isInteger(salvo?.acertos) ? salvo : null;
  } catch {
    return null;
  }
}

function salvarRecorde(valor) {
  try {
    localStorage.setItem(CHAVE_RECORDE, JSON.stringify(valor));
  } catch {
    // sem armazenamento: o quiz continua funcionando
  }
}

function mostrarRecorde() {
  const recorde = lerRecorde();
  melhor.textContent = recorde ? `Melhor resultado: ${recorde.acertos} de ${recorde.total}` : '';
}

/* ---------- renderização ---------- */

function mostrarPergunta() {
  const p = perguntas[atual];
  respondida = false;

  progresso.textContent = `Pergunta ${atual + 1} de ${perguntas.length}`;
  legenda.textContent = p.pergunta;
  erro.textContent = '';
  feedback.textContent = '';
  delete feedback.dataset.estado;
  btnResponder.hidden = false;
  btnProxima.hidden = true;
  btnProxima.textContent = atual === perguntas.length - 1 ? 'Ver resultado' : 'Próxima pergunta';

  const itens = p.opcoes.map((texto, i) => {
    const rotulo = document.createElement('label');
    rotulo.className = 'opcao';
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'resposta';
    radio.value = String(i);
    radio.required = true;
    const span = document.createElement('span');
    span.textContent = texto; // dados sempre por textContent
    rotulo.append(radio, span);
    return rotulo;
  });
  opcoesBox.replaceChildren(...itens);
  opcoesBox.querySelector('input').focus();
}

function responder() {
  if (!form.checkValidity()) {
    erro.textContent = 'Escolha uma alternativa antes de responder.';
    return;
  }
  erro.textContent = '';

  const p = perguntas[atual];
  const escolhida = Number(new FormData(form).get('resposta'));
  const acertou = escolhida === p.correta;
  if (acertou) acertos += 1;
  respondida = true;

  const rotulos = [...opcoesBox.querySelectorAll('.opcao')];
  rotulos.forEach((rotulo, i) => {
    rotulo.querySelector('input').disabled = true;
    if (i === p.correta) rotulo.dataset.estado = 'correta';
    else if (i === escolhida) rotulo.dataset.estado = 'errada';
  });

  feedback.dataset.estado = acertou ? 'ok' : 'erro';
  feedback.textContent = `${acertou ? 'Correto!' : 'Não foi dessa vez.'} ${p.explicacao}`;

  btnResponder.hidden = true;
  btnProxima.hidden = false;
  btnProxima.focus();
}

function mostrarFinal() {
  areaQuiz.hidden = true;
  final.hidden = false;

  const total = perguntas.length;
  resultado.textContent = `Você acertou ${acertos} de ${total} perguntas.`;

  const recorde = lerRecorde();
  if (!recorde || acertos > recorde.acertos) {
    salvarRecorde({ acertos, total });
    recordeTexto.textContent = recorde ? 'Novo recorde!' : 'Primeiro resultado salvo neste navegador.';
  } else {
    recordeTexto.textContent = `Seu melhor resultado é ${recorde.acertos} de ${recorde.total}.`;
  }
  resultado.focus();
}

function reiniciar() {
  atual = 0;
  acertos = 0;
  final.hidden = true;
  areaQuiz.hidden = false;
  mostrarRecorde();
  mostrarPergunta();
}

/* ---------- eventos ---------- */

form.addEventListener('submit', (evento) => {
  evento.preventDefault();
  if (!respondida) responder();
});

btnProxima.addEventListener('click', () => {
  if (atual === perguntas.length - 1) {
    mostrarFinal();
  } else {
    atual += 1;
    mostrarPergunta();
  }
});

btnReiniciar.addEventListener('click', reiniciar);

/* ---------- carregamento ---------- */

async function carregar() {
  try {
    const resposta = await fetch('perguntas.json');
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    perguntas = await resposta.json();
    areaQuiz.hidden = false;
    mostrarRecorde();
    mostrarPergunta();
  } catch (e) {
    erroCarga.hidden = false;
    erroCarga.textContent =
      `Não foi possível carregar as perguntas (${e.message}). ` +
      'Recarregue a página ou, se estiver abrindo o arquivo direto do computador, use o Live Server.';
  }
}

carregar();
