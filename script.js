const somar = (a, b) => a + b;
const subtrair = (a, b) => a - b;
const multiplicar = (a, b) => a * b;
const dividir = (a, b) => a / b;

const operacoes = { "+": somar, "-": subtrair, "*": multiplicar, "/": dividir };
const operate = (operador, a, b) => operacoes[operador](a, b);

const visor = document.querySelector("#visor");
const botaoPonto = document.querySelector("#ponto");

let anterior = null;
let operador = null;
let atual = "0";
let novoNumero = true; // o próximo dígito começa um número novo

function atualizarVisor(mensagem) {
  visor.textContent = mensagem ?? atual;
  visor.classList.toggle("erro", Boolean(mensagem));
  botaoPonto.disabled = !novoNumero && atual.includes(".");
}

function formatar(numero) {
  let texto = String(Number(numero.toPrecision(12)));
  if (texto.length > 12) texto = String(Number(numero.toPrecision(9)));
  if (texto.length > 12) texto = numero.toExponential(5);
  return texto;
}

function limpar() {
  anterior = null;
  operador = null;
  atual = "0";
  novoNumero = true;
  atualizarVisor();
}

function digitar(digito) {
  if (novoNumero || atual === "0") atual = digito;
  else if (atual.length < 12) atual += digito;
  novoNumero = false;
  atualizarVisor();
}

function ponto() {
  if (novoNumero) atual = "0.";
  else if (!atual.includes(".")) atual += ".";
  novoNumero = false;
  atualizarVisor();
}

function apagar() {
  if (novoNumero) return;
  atual = atual.slice(0, -1);
  if (atual === "") {
    atual = "0";
    novoNumero = true;
  }
  atualizarVisor();
}

// Calcula o par pendente. Retorna false se houve erro.
function calcular() {
  const b = Number(atual);
  if (operador === "/" && b === 0) {
    limpar();
    atualizarVisor("Dividir por zero? Boa tentativa, gênio.");
    return false;
  }
  atual = formatar(operate(operador, anterior, b));
  operador = null;
  novoNumero = true;
  atualizarVisor();
  return true;
}

function escolherOperador(novoOperador) {
  // Operadores seguidos: só troca, sem calcular
  if (operador && novoNumero) {
    operador = novoOperador;
    return;
  }
  if (operador && !calcular()) return;
  anterior = Number(atual);
  operador = novoOperador;
  novoNumero = true;
  atualizarVisor();
}

function igual() {
  if (operador && !novoNumero) calcular();
}

const acoes = { limpar, apagar, ponto, igual };

document.querySelector(".teclas").addEventListener("click", (evento) => {
  const botao = evento.target.closest("button");
  if (!botao) return;
  const { digito, operador: op, acao } = botao.dataset;
  if (digito) digitar(digito);
  else if (op) escolherOperador(op);
  else acoes[acao]();
});

document.addEventListener("keydown", (evento) => {
  if (evento.ctrlKey || evento.metaKey || evento.altKey) return;
  const tecla = evento.key;

  if (/^[0-9]$/.test(tecla)) digitar(tecla);
  else if (tecla in operacoes) escolherOperador(tecla);
  else if (tecla === "Enter" || tecla === "=") igual();
  else if (tecla === "." || tecla === ",") ponto();
  else if (tecla === "Backspace") apagar();
  else if (tecla === "Escape") limpar();
  else return;

  evento.preventDefault();
});