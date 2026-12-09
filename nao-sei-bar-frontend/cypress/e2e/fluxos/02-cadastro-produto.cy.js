import { diaUtc, produtoValido } from "../../support/dados";

// Fluxo crítico 2 — Cadastro de produto (Gestão de Produtos)
// Requisito: RF05 (Registro de Informações)
// Casos manuais: CT06, CT07, CT08 e CT09
//
// O cadastro é feito pela tela (modal "Cadastrar produto"). Cada teste confere
// a resposta da API à requisição que a tela enviou e consulta a API para
// confirmar se o produto foi ou não gravado.
// As mensagens de sucesso e de erro na tela ainda não existem (BUG005 e
// BUG006); elas são verificadas na suíte de defeitos conhecidos.
describe("Fluxo 2 — Cadastro de produto (RF05)", () => {
  let gestor;
  let idsCriados;

  before(() => {
    cy.criarFuncionario({ funcao: "GestorDeEstoque" }).then((f) => (gestor = f));
  });

  beforeEach(() => {
    idsCriados = [];
    cy.intercept("GET", "**/api/Gestor/ListarProdutos*").as("listarProdutos");
    cy.intercept("POST", "**/api/Gestor/CadastrarProduto").as("cadastrarProduto");

    // Pré-condição: Gestor de Estoque autenticado e tela de cadastro aberta.
    cy.entrarNoSistema(gestor);
    cy.wait("@listarProdutos");
    cy.get("[data-cy=abrir-cadastro-produto]").click();
    cy.get("[data-cy=modal-cadastro-produto]")
      .should("be.visible")
      .and("contain.text", "Cadastrar produto");
  });

  afterEach(() => {
    idsCriados.forEach((id) => cy.excluirProdutoApi(id));
  });

  const salvar = () => cy.get("[data-cy=salvar-produto]").click();

  const deveCadastrar = (produto) => {
    cy.wait("@cadastrarProduto").then(({ response }) => {
      expect(response.statusCode, "status da resposta").to.eq(200);
      expect(response.body.id, "id gerado").to.be.a("number");
      idsCriados.push(response.body.id);

      expect(response.body.nome).to.eq(produto.nome);
      expect(response.body.tipo).to.eq(produto.tipo);
      expect(response.body.marca).to.eq(produto.marca);
      expect(response.body.valorVenda).to.eq(produto.valor);
      expect(response.body.quantidade).to.eq(produto.quantidade);
      expect(response.body.validade).to.match(new RegExp(`^${produto.validade}`));
    });
    cy.produtosComApi("nome", produto.nome).should("have.length", 1);
  };

  const deveRecusar = (statusEsperado, campo, valor) => {
    cy.wait("@cadastrarProduto")
      .its("response.statusCode")
      .should("eq", statusEsperado);
    cy.produtosComApi(campo, valor).should("have.length", 0);
  };

  context("CT06 — campos obrigatórios (Particionamento de Equivalência)", () => {
    it("CT06: cadastra o produto com todos os campos preenchidos corretamente", () => {
      const produto = produtoValido({ tipo: "Vodka" });
      cy.preencherProduto(produto);
      salvar();
      deveCadastrar(produto);
    });

    it("CT06-V1: não cadastra o produto com o nome vazio", () => {
      const produto = produtoValido();
      cy.preencherProduto({ ...produto, nome: undefined });
      salvar();
      deveRecusar(400, "marca", produto.marca);
    });

    it("CT06-V2: não cadastra o produto com o valor sem preenchimento", () => {
      const produto = produtoValido();
      cy.preencherProduto({ ...produto, valor: undefined });
      cy.get("[data-cy=produto-valor]").should("have.value", "0");
      salvar();
      deveRecusar(400, "nome", produto.nome);
    });

    it("CT06-V3: não cadastra o produto com a marca vazia", () => {
      const produto = produtoValido();
      cy.preencherProduto({ ...produto, marca: undefined });
      salvar();
      deveRecusar(400, "nome", produto.nome);
    });
  });

  context("CT07 — produto duplicado (Particionamento de Equivalência)", () => {
    it("CT07: não cadastra novamente um produto que já existe (BUG007)", () => {
      const existente = produtoValido();
      cy.criarProdutoApi(existente).then((p) => idsCriados.push(p.id));

      cy.preencherProduto(existente);
      salvar();

      cy.wait("@cadastrarProduto").its("response.statusCode").should("eq", 409);
      cy.produtosComApi("nome", existente.nome).should("have.length", 1);
    });
  });

  context("CT08 — limites de quantidade e valor (Análise de Valor-Limite)", () => {
    // Quantidade: o Plano de Teste aceita valores >= 1.
    [
      { quantidade: -1, aceito: false, faixa: "abaixo do limite" },
      { quantidade: 0, aceito: false, faixa: "abaixo do limite" },
      { quantidade: 1, aceito: true, faixa: "no limite" },
      { quantidade: 2, aceito: true, faixa: "acima do limite" },
    ].forEach(({ quantidade, aceito, faixa }) => {
      it(`CT08: quantidade = ${quantidade} (${faixa}) é ${aceito ? "aceita" : "rejeitada"}`, () => {
        const produto = produtoValido({ quantidade });
        cy.preencherProduto(produto);
        salvar();
        if (aceito) deveCadastrar(produto);
        else deveRecusar(400, "nome", produto.nome);
      });
    });

    // Valor de venda: regra implementada após o BUG008 é "valor > 1".
    [
      { valor: -1, aceito: false, faixa: "abaixo do limite" },
      { valor: 0, aceito: false, faixa: "abaixo do limite" },
      { valor: 1, aceito: false, faixa: "no limite (exclusivo)" },
      { valor: 2, aceito: true, faixa: "acima do limite" },
    ].forEach(({ valor, aceito, faixa }) => {
      it(`CT08: valor = ${valor} (${faixa}) é ${aceito ? "aceito" : "rejeitado"} (BUG008)`, () => {
        const produto = produtoValido({ valor });
        cy.preencherProduto(produto);
        salvar();
        if (aceito) deveCadastrar(produto);
        else deveRecusar(400, "nome", produto.nome);
      });
    });
  });

  context("CT09 — limite da data de validade (Análise de Valor-Limite)", () => {
    [
      { dias: -1, descricao: "dia anterior", aceito: false },
      { dias: 0, descricao: "dia atual", aceito: false },
      { dias: 1, descricao: "dia posterior", aceito: true },
    ].forEach(({ dias, descricao, aceito }) => {
      it(`CT09: validade no ${descricao} é ${aceito ? "aceita" : "rejeitada"} (BUG009)`, () => {
        const produto = produtoValido({ validade: diaUtc(dias) });
        cy.preencherProduto(produto);
        salvar();
        if (aceito) deveCadastrar(produto);
        else deveRecusar(400, "nome", produto.nome);
      });
    });
  });
});
