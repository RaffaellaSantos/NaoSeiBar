import { gerarCpf, produtoValido, textoUnico } from "../../support/dados";

// Suíte de defeitos conhecidos
//
// Cada teste verifica o comportamento ESPERADO pelo Plano de Teste em um ponto
// onde há bug com status "Aberto" no Bug Report (ou defeito novo encontrado
// pela automação). Enquanto o defeito existir, o teste FALHA: a falha é a
// evidência do bug. Quando o bug for corrigido, o teste passa a ser
// regressão e pode ser movido para cypress/e2e/fluxos.
//
// Executar com: npm run test:e2e:bugs

// A mensagem pode ser exibida por window.alert ou no corpo da página.
const deveExibirMensagem = (alerta, texto) => {
  cy.get("body").should(($body) => {
    const viaAlerta = alerta
      .getCalls()
      .some((chamada) => String(chamada.args[0]).includes(texto));
    const naPagina = $body.text().includes(texto);
    expect(viaAlerta || naPagina, `mensagem "${texto}" exibida ao usuário`).to.eq(true);
  });
};

describe("Defeitos conhecidos — Autenticação", () => {
  let funcionario;
  let alerta;

  before(() => {
    cy.criarFuncionario().then((f) => (funcionario = f));
  });

  beforeEach(() => {
    alerta = cy.stub().as("alerta");
    cy.on("window:alert", alerta);
    cy.intercept("POST", "**/api/Login/login").as("login");
    cy.visit("/");
  });

  it('BUG001 (CT01-V1): CPF não cadastrado exibe "Usuário não cadastrado."', () => {
    cy.preencherLogin(gerarCpf(), "12345678");
    cy.get("[data-cy=login-entrar]").click();
    cy.wait("@login");
    deveExibirMensagem(alerta, "Usuário não cadastrado.");
  });

  it('BUG002 (CT01-V2): senha incorreta exibe "Login inválido"', () => {
    cy.preencherLogin(funcionario.cpf, `${funcionario.senha}9`);
    cy.get("[data-cy=login-entrar]").click();
    cy.wait("@login");
    deveExibirMensagem(alerta, "Login inválido");
  });

  it("BUG003 (CT01-V3): campos vazios não enviam o formulário e sinalizam os campos obrigatórios", () => {
    cy.get("[data-cy=login-entrar]").click();
    deveExibirMensagem(alerta, "Campos Obrigatórios para login");
    cy.get("@login.all").should("have.length", 0);
  });
});

describe("Defeitos conhecidos — Cadastro de produto", () => {
  let gestor;
  let alerta;
  let idsCriados;

  before(() => {
    cy.criarFuncionario().then((f) => (gestor = f));
  });

  beforeEach(() => {
    idsCriados = [];
    alerta = cy.stub().as("alerta");
    cy.on("window:alert", alerta);
    cy.intercept("POST", "**/api/Gestor/CadastrarProduto").as("cadastrarProduto");
    cy.entrarNoSistema(gestor);
    cy.get("[data-cy=abrir-cadastro-produto]").click();
    cy.get("[data-cy=modal-cadastro-produto]").should("be.visible");
  });

  afterEach(() => {
    idsCriados.forEach((id) => cy.excluirProdutoApi(id));
  });

  it('BUG005 (CT06): após cadastro válido, exibe "Produto cadastrado" e fecha o modal', () => {
    cy.preencherProduto(produtoValido());
    cy.get("[data-cy=salvar-produto]").click();
    cy.wait("@cadastrarProduto").then(({ response }) => {
      expect(response.statusCode).to.eq(200);
      idsCriados.push(response.body.id);
    });

    deveExibirMensagem(alerta, "Produto cadastrado");
    cy.get("[data-cy=modal-cadastro-produto]").should("not.exist");
  });

  it('BUG006 (CT06-V1): campo obrigatório vazio exibe "Ainda há campos obrigatórios para serem preenchidos."', () => {
    cy.preencherProduto({ ...produtoValido(), nome: undefined });
    cy.get("[data-cy=salvar-produto]").click();

    deveExibirMensagem(alerta, "Ainda há campos obrigatórios para serem preenchidos.");
  });
});

describe("Defeitos conhecidos — Consulta de produtos", () => {
  let gestor;
  let idsCriados;

  const linhas = () => cy.get("[data-cy=tabela-produtos] [data-cy=linha-produto]");

  before(() => {
    cy.criarFuncionario().then((f) => (gestor = f));
  });

  beforeEach(() => {
    idsCriados = [];
  });

  afterEach(() => {
    idsCriados.forEach((id) => cy.excluirProdutoApi(id));
  });

  it("BUG010 (CT10): a busca por nome exibe apenas os produtos correspondentes", () => {
    const produto = produtoValido();
    cy.criarProdutoApi(produto).then((p) => idsCriados.push(p.id));
    cy.criarProdutoApi(produtoValido()).then((p) => idsCriados.push(p.id));
    cy.entrarNoSistema(gestor);

    cy.get("[data-cy=busca-produtos]").type(produto.nome);

    linhas().should("have.length", 1);
    linhas().first().find("[data-cy=celula-nome]").should("have.text", produto.nome);
  });

  it("BUG010 (CT10 variação inválida): busca sem correspondência não exibe produtos", () => {
    cy.criarProdutoApi(produtoValido()).then((p) => idsCriados.push(p.id));
    cy.entrarNoSistema(gestor);
    linhas().should("have.length.greaterThan", 0);

    cy.get("[data-cy=busca-produtos]").type(textoUnico("Inexistente"));

    linhas().should("have.length", 0);
  });

  it("NOVO-01 (RF07): um produto recém-cadastrado aparece na listagem, mesmo com mais de 10 produtos", () => {
    // A tela chama ListarProdutos sem parâmetros de paginação e não tem
    // controles de página: só os 10 primeiros produtos aparecem.
    cy.listarProdutosApi().then((itens) => {
      const faltam = Math.max(0, 10 - itens.length);
      Cypress._.times(faltam, () =>
        cy.criarProdutoApi(produtoValido()).then((p) => idsCriados.push(p.id))
      );
    });
    const novo = produtoValido();
    cy.criarProdutoApi(novo).then((p) => idsCriados.push(p.id));

    cy.entrarNoSistema(gestor);

    cy.contains("[data-cy=celula-nome]", novo.nome).should("be.visible");
  });

  it("NOVO-02 (RF07): com a API fora do ar, a tela de produtos continua utilizável", () => {
    // Stub: simula a falha da dependência externa (API).
    cy.intercept("GET", "**/api/Gestor/ListarProdutos*", { forceNetworkError: true }).as(
      "listarFalha"
    );
    // A tela registra no console o resultado da busca (products) depois de
    // tratar a resposta: o teste espera esse registro para só então verificar
    // o estado final da tela. O login é uma navegação do lado do cliente, então
    // o espião instalado na tela de login continua valendo em /produtos.
    cy.visit("/");
    cy.window().then((win) => cy.spy(win.console, "log").as("consoleLog"));
    cy.preencherLogin(gestor.cpf, gestor.senha);
    cy.get("[data-cy=login-entrar]").click();
    cy.location("pathname").should("eq", "/produtos");

    cy.wait("@listarFalha");
    cy.get("@consoleLog").should("have.been.calledWith", undefined);

    cy.get("[data-cy=tabela-produtos]").should("be.visible");
    cy.get("[data-cy=abrir-cadastro-produto]").click();
    cy.get("[data-cy=modal-cadastro-produto]").should("be.visible");
  });
});
