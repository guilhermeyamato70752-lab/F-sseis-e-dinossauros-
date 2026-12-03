// contato.js — formulário com validação por atributos (Atividade 4)
// O HTML declara as regras (required, minlength, pattern, min, max, type);
// o navegador valida (checkValidity) e o JS só mostra o resultado em
// aria-invalid e em mensagens na tela.

const form = document.querySelector('#form');
const msg = document.querySelector('#msg');
const saidaJson = document.querySelector('#json');
const selectInteresse = document.querySelector('#interesse');
const ajudaInteresse = document.querySelector('#ajuda-interesse');
const campoData = document.querySelector('#data');

/* ---------- atributos dinâmicos ---------- */

// a data desejada não pode ser anterior a hoje: grava o atributo min
const hoje = new Date().toLocaleDateString('en-CA'); // AAAA-MM-DD no fuso local
campoData.setAttribute('min', hoje);

/* ---------- mensagens em português para cada tipo de erro ---------- */

function mensagemDeErro(campo) {
  const v = campo.validity;
  if (v.valueMissing) return 'Preencha este campo.';
  if (v.typeMismatch) return 'Informe um e-mail válido, como nome@exemplo.com.';
  if (v.tooShort) {
    return `Digite pelo menos ${campo.minLength} caracteres (você digitou ${campo.value.length}).`;
  }
  if (v.patternMismatch) return `Use o formato ${campo.dataset.formato ?? 'indicado'}.`;
  if (v.rangeUnderflow) {
    return campo.type === 'date' ? 'Escolha uma data a partir de hoje.' : `O valor mínimo é ${campo.min}.`;
  }
  if (v.rangeOverflow) return `O valor máximo é ${campo.max}.`;
  if (v.badInput || v.stepMismatch) return 'Informe um número inteiro válido.';
  return campo.validationMessage;
}

function validarCampo(campo) {
  const valido = campo.checkValidity();
  campo.setAttribute('aria-invalid', String(!valido)); // o CSS e o leitor de tela reagem
  const area = document.querySelector(`#erro-${campo.name}`);
  if (area) area.textContent = valido ? '' : mensagemDeErro(campo);
  return valido;
}

function limparEstado() {
  for (const campo of form.elements) {
    campo.removeAttribute('aria-invalid');
  }
  for (const area of form.querySelectorAll('.erro-campo')) area.textContent = '';
}

function mostrarMensagem(texto, estado) {
  msg.textContent = texto;
  msg.dataset.estado = estado;
}

/* ---------- eventos ---------- */

// valida ao sair do campo; se já estava com erro, revalida enquanto digita
form.addEventListener('focusout', (evento) => {
  const campo = evento.target;
  if (campo.willValidate && campo.name) validarCampo(campo);
});

form.addEventListener('input', (evento) => {
  const campo = evento.target;
  if (campo.getAttribute('aria-invalid') === 'true') validarCampo(campo);
});

form.addEventListener('submit', (evento) => {
  evento.preventDefault();
  saidaJson.hidden = true;

  const campos = [...form.elements].filter((c) => c.willValidate && c.name);
  const invalidos = campos.filter((c) => !validarCampo(c));

  if (invalidos.length > 0) {
    mostrarMensagem(
      `Confira os campos destacados (${invalidos.length} com problema).`,
      'erro'
    );
    invalidos[0].focus();
    return;
  }

  const dados = Object.fromEntries(new FormData(form)); // FormData -> objeto -> JSON
  // reset primeiro: ele dispara o evento "reset", que limpa mensagens
  form.reset();
  mostrarMensagem(
    `Obrigado, ${dados.nome}! Sua mensagem foi registrada (simulação: nenhum dado é enviado a um servidor).`,
    'ok'
  );
  saidaJson.textContent = JSON.stringify(dados, null, 2);
  saidaJson.hidden = false;
});

form.addEventListener('reset', () => {
  limparEstado();
  mostrarMensagem('', '');
  saidaJson.hidden = true;
});

/* ---------- lista de dinossauros vinda do JSON (integração com o catálogo) ---------- */

async function carregarInteresses() {
  try {
    const resposta = await fetch('dados.json');
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    const dinossauros = await resposta.json();
    const nomes = dinossauros.map((d) => d.nome).toSorted((a, b) => a.localeCompare(b, 'pt-BR'));
    const outro = selectInteresse.querySelector('option[value="Outro assunto"]');
    for (const nome of nomes) {
      const opcao = document.createElement('option');
      opcao.value = nome;
      opcao.textContent = nome;
      outro.before(opcao);
    }
  } catch {
    ajudaInteresse.textContent =
      'Não foi possível carregar a lista de dinossauros. Escolha “Outro assunto”.';
  }
}

carregarInteresses();
