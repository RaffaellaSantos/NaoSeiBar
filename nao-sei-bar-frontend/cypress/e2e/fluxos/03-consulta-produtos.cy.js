import { produtoValido } from "../../support/dados";

// Fluxo crítico 3 — Consulta de produtos (Gestão de Produtos / Estoque)
// Requisitos: RF07 (Consulta de Produtos) e RF18 (Relatório de Quantidade)
// Casos manuais: CT10 e CT21
//
// A busca por nome (CT10, BUG010 corrigido) é verificada na suíte de
// defeitos conhecidos, junto com NOVO-01 e NOVO-02.
describe("Fluxo 3 — Consulta de produtos (RF07, RF18)", () => {
  let gestor;
  let produto;

  before(() => {
    cy.criarFuncionario({ funcao: "GestorDeEstoque" }).then((f) => (gestor = f));
  });

  beforeEach(() => {
    // Garante ao menos um produto cadastrado (pré-condição do CT10/CT21).
    cy.criarProdutoApi(produtoValido()).then((p) => (produto = p));
  });

  afterEach(() => {
    if (produto) cy.excluirProdutoApi(produto.id);
  });

  const linhas = () => cy.get("[data-cy=tabela-produtos] [data-cy=linha-produto]");

  it("CT21 / RF07: lista cada produto retornado pela API com ID, nome, tipo e quantidade", () => {
    cy.intercept("GET", "**/api/Gestor/ListarProdutos*").as("listarProdutos");
    cy.entrarNoSistema(gestor);

    cy.wait("@listarProdutos").then(({ response }) => {
      expect(response.statusCode).to.eq(200);
      const itens = response.body.items;
      expect(itens, "produtos retornados pela API").to.have.length.greaterThan(0);

      linhas().should("have.length", itens.length);
      itens.forEach((item, i) => {
        linhas()
          .eq(i)
          .within(() => {
            cy.get("[data-cy=celula-id]").should("have.text", String(item.id));
            cy.get("[data-cy=celula-nome]").should("have.text", item.nome);
            cy.get("[data-cy=celula-tipo]").should("have.text", item.tipo);
            cy.get("[data-cy=celula-quantidade]").should("have.text", String(item.quantidade));
          });
      });
    });
  });

  it("RF07: expande a linha e exibe o detalhe do lote do produto", () => {
    cy.intercept("GET", "**/api/Gestor/ListarProdutos*").as("listarProdutos");
    cy.entrarNoSistema(gestor);

    cy.wait("@listarProdutos").then(({ response }) => {
      const item = response.body.items[0];

      cy.get("[data-cy=detalhe-lote]").should("not.exist");
      linhas().first().find('button[aria-label="expand row"]').click();

      cy.get("[data-cy=detalhe-lote]")
        .should("be.visible")
        .and("contain.text", "Lote Detalhado")
        .within(() => {
          cy.get("tbody tr td").eq(0).should("have.text", String(item.lote.id));
          cy.get("tbody tr td").eq(3).should("have.text", item.marca);
          cy.get("tbody tr td")
            .eq(4)
            .should("have.text", new Date(item.validade).toLocaleDateString());
        });

      // Recolher a linha esconde o detalhe novamente.
      linhas().first().find('button[aria-label="expand row"]').click();
      cy.get("[data-cy=detalhe-lote]").should("not.exist");
    });
  });

  it("CT21-V3 / RF07: com a API sem produtos, exibe a tabela vazia sem erro", () => {
    // Stub: isola a tela da base real para simular o estoque vazio.
    cy.intercept("GET", "**/api/Gestor/ListarProdutos*", {
      statusCode: 200,
      body: { pageNumber: 1, pageSize: 10, currentPage: 0, items: [] },
    }).as("listarVazio");
    cy.entrarNoSistema(gestor);

    cy.wait("@listarVazio");
    cy.get("[data-cy=tabela-produtos]")
      .should("be.visible")
      .find("thead")
      .should("contain.text", "ID")
      .and("contain.text", "Nome")
      .and("contain.text", "Tipo")
      .and("contain.text", "Quantidade");
    linhas().should("have.length", 0);
    cy.get("[data-cy=tabela-mensagem]").should("have.text", "Nenhum produto cadastrado.");
    cy.get("[data-cy=abrir-cadastro-produto]").should("be.enabled");
  });
});
