import { gerarCpf, textoUnico } from "./dados";

const api = (caminho) => `${Cypress.expose("apiUrl")}${caminho}`;

// ---------------------------------------------------------------------------
// Preparação de dados pela API (pré-condições dos casos de teste)
// Os endpoints usam [FromForm], então o corpo vai como formulário.
// ---------------------------------------------------------------------------

// Cadastra um funcionário e devolve { cpf, senha, nome, status }.
// A senha é gerada pela API e vem na resposta do cadastro.
Cypress.Commands.add(
  "criarFuncionario",
  ({ status = true, funcao = "GestorDeEstoque" } = {}) => {
    const funcionario = {
      Cpf: gerarCpf(),
      Nome: textoUnico("Funcionario Cypress"),
      DataNascimento: "1995-03-15",
      Funcao: funcao,
      Salario: 2500,
      Status: status,
      DataContratacao: "2024-01-10",
      CargaHorario: 40,
      Telefone: "(92) 99123-4567",
    };

    return cy
      .request({
        method: "POST",
        url: api("/CadastrarFuncionario"),
        form: true,
        body: funcionario,
      })
      .then(({ status: http, body }) => {
        expect(http, "cadastro do funcionário (pré-condição)").to.eq(200);
        expect(body.senha, "senha gerada pela API").to.be.a("string").and.not.be.empty;
        return { cpf: body.cpf, senha: body.senha, nome: body.nome, status: body.status };
      });
  }
);

// Cadastra um produto direto pela API e devolve o corpo da resposta (com id).
Cypress.Commands.add("criarProdutoApi", (produto) => {
  return cy
    .request({
      method: "POST",
      url: api("/api/Gestor/CadastrarProduto"),
      form: true,
      body: {
        Nome: produto.nome,
        Tipo: produto.tipo,
        ValorVenda: produto.valor,
        Marca: produto.marca,
        Quantidade: produto.quantidade,
        Validade: produto.validade,
      },
    })
    .then(({ status, body }) => {
      expect(status, "cadastro do produto (pré-condição)").to.eq(200);
      return body;
    });
});

Cypress.Commands.add("excluirProdutoApi", (id) => {
  return cy.request({
    method: "DELETE",
    url: api(`/api/Gestor/DeletarProduto/${id}`),
    failOnStatusCode: false,
  });
});

// Lista todos os produtos cadastrados (uma página grande o bastante).
Cypress.Commands.add("listarProdutosApi", () => {
  return cy
    .request(api("/api/Gestor/ListarProdutos?PageSize=10000"))
    .its("body.items");
});

// Produtos cadastrados cujo campo `campo` é igual a `valor`.
Cypress.Commands.add("produtosComApi", (campo, valor) => {
  return cy
    .listarProdutosApi()
    .then((itens) => itens.filter((p) => p[campo] === valor));
});

// ---------------------------------------------------------------------------
// Ações de interface
// ---------------------------------------------------------------------------

Cypress.Commands.add("preencherLogin", (cpf, senha) => {
  if (cpf) cy.get("[data-cy=login-cpf]").type(cpf);
  if (senha) cy.get("[data-cy=login-senha]").type(senha, { log: false });
});

// Faz login pela tela e confirma a chegada à área logada (Produtos).
Cypress.Commands.add("entrarNoSistema", ({ cpf, senha }) => {
  cy.intercept("POST", "**/api/Login/login").as("loginPreCondicao");
  cy.visit("/");
  cy.preencherLogin(cpf, senha);
  cy.get("[data-cy=login-entrar]").click();
  cy.wait("@loginPreCondicao").its("response.statusCode").should("eq", 200);
  cy.location("pathname").should("eq", "/produtos");
});

// Preenche o modal "Cadastrar produto". Campos ausentes ficam como estão
// (o modal abre com textos vazios, valor e quantidade 0 e tipo NaoAlcoolico).
Cypress.Commands.add("preencherProduto", (produto) => {
  // Os campos numéricos são controlados pelo React e voltam para "0" quando
  // ficam vazios: em vez de clear(), o conteúdo é selecionado e sobrescrito.
  const campos = {
    nome: { seletor: "[data-cy=produto-nome]", prefixo: "" },
    valor: { seletor: "[data-cy=produto-valor]", prefixo: "{selectall}" },
    marca: { seletor: "[data-cy=produto-marca]", prefixo: "" },
    quantidade: { seletor: "[data-cy=produto-quantidade]", prefixo: "{selectall}" },
    validade: { seletor: "[data-cy=produto-validade]", prefixo: "" },
  };

  cy.get("[data-cy=modal-cadastro-produto]").within(() => {
    Object.entries(campos).forEach(([campo, { seletor, prefixo }]) => {
      if (produto[campo] === undefined || produto[campo] === "") return;
      cy.get(seletor).type(`${prefixo}${produto[campo]}`);
      cy.get(seletor).should("have.value", String(produto[campo]));
    });
    if (produto.tipo) cy.get("[data-cy=produto-tipo]").select(produto.tipo);
  });
});
