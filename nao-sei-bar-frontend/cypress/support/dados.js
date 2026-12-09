// Geração de massa de dados. Cada teste cria os próprios registros com
// valores únicos, para não depender de dados pré-existentes nem da ordem
// de execução.

// CPF válido (dígitos verificadores pelo módulo 11), no formato 000.000.000-00.
export function gerarCpf() {
  const base = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10));
  if (base.every((d) => d === base[0])) base[8] = (base[8] + 1) % 10;

  const digito = (numeros) => {
    const soma = numeros.reduce(
      (acc, d, i) => acc + d * (numeros.length + 1 - i),
      0
    );
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };

  const d1 = digito(base);
  const d2 = digito([...base, d1]);
  const cpf = [...base, d1, d2].join("");
  return `${cpf.slice(0, 3)}.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-${cpf.slice(9)}`;
}

export function textoUnico(prefixo) {
  const sufixo = Math.random().toString(36).slice(2, 7);
  return `${prefixo} ${Date.now()}${sufixo}`;
}

// Data no formato yyyy-MM-dd, deslocada em dias a partir de hoje.
// A API compara a validade com DateTime.UtcNow (ver DEF-11 no relatório de
// qualidade), então "hoje" é o dia em UTC: assim o resultado não depende do
// horário em que a suíte roda.
export function diaUtc(deslocamentoEmDias = 0) {
  const data = new Date();
  data.setUTCDate(data.getUTCDate() + deslocamentoEmDias);
  return data.toISOString().slice(0, 10);
}

export function produtoValido(sobrescritas = {}) {
  return {
    nome: textoUnico("Produto Cypress"),
    tipo: "Cerveja",
    valor: 15,
    marca: textoUnico("Marca Cypress"),
    quantidade: 10,
    validade: diaUtc(30),
    ...sobrescritas,
  };
}
