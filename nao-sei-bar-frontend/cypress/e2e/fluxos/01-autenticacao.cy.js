import { gerarCpf } from "../../support/dados";

// Fluxo crítico 1 — Autenticação
// Requisitos: RF02 (Validação de Login) e RF04 (Gerenciamento de Sessões)
// Casos manuais: CT01 (Particionamento de Equivalência) e CT02 (Tabela de Decisão)
describe("Fluxo 1 — Autenticação (RF02, RF04)", () => {
  let funcionarioAtivo;
  let funcionarioInativo;
  let alerta;

  before(() => {
    cy.criarFuncionario({ status: true }).then((f) => (funcionarioAtivo = f));
    cy.criarFuncionario({ status: false }).then((f) => (funcionarioInativo = f));
  });

  beforeEach(() => {
    alerta = cy.stub().as("alerta");
    cy.on("window:alert", alerta);
    cy.intercept("POST", "**/api/Login/login").as("login");
    cy.visit("/");
    cy.get("[data-cy=login-cpf]").should("be.visible");
  });

  // O sistema avisa a falha de login com window.alert, com a mensagem do
  // Plano de Teste para cada caso (BUG001, BUG002 e BUG003 corrigidos).
  const deveNegarAcesso = (mensagem) => {
    cy.get("@alerta").should("have.been.calledOnceWith", mensagem);
    cy.location("pathname").should("eq", "/");
    cy.get("[data-cy=login-entrar]").should("be.visible");
  };

  it("CT01 / CT02-R1: autoriza o acesso com CPF cadastrado, senha correta e conta ativa", () => {
    cy.preencherLogin(funcionarioAtivo.cpf, funcionarioAtivo.senha);
    cy.get("[data-cy=login-entrar]").click();

    cy.wait("@login").then(({ request, response }) => {
      expect(request.body, "CPF enviado").to.include(funcionarioAtivo.cpf);
      expect(response.statusCode).to.eq(200);
      expect(response.body).to.eq(true);
    });
    cy.location("pathname").should("eq", "/produtos");
    cy.contains("h1", "Produtos").should("be.visible");
    cy.get("[data-cy=tabela-produtos]").should("be.visible");
    cy.get("@alerta").should("not.have.been.called");
  });

  it("CT01-V1 / CT02-R4: nega o acesso com CPF não cadastrado", () => {
    cy.preencherLogin(gerarCpf(), "12345678");
    cy.get("[data-cy=login-entrar]").click();

    cy.wait("@login").its("response.statusCode").should("eq", 401);
    deveNegarAcesso("Usuário não cadastrado.");
  });

  it("CT01-V2 / CT02-R3: nega o acesso com CPF cadastrado e senha incorreta", () => {
    cy.preencherLogin(funcionarioAtivo.cpf, `${funcionarioAtivo.senha}9`);
    cy.get("[data-cy=login-entrar]").click();

    cy.wait("@login").its("response.statusCode").should("eq", 401);
    deveNegarAcesso("Login inválido");
  });

  it("CT02-R2: nega o acesso a funcionário com conta inativa, mesmo com a senha correta (BUG004)", () => {
    expect(funcionarioInativo.status, "pré-condição: conta inativa").to.eq(false);
    cy.preencherLogin(funcionarioInativo.cpf, funcionarioInativo.senha);
    cy.get("[data-cy=login-entrar]").click();

    cy.wait("@login").its("response.statusCode").should("eq", 401);
    deveNegarAcesso("Login inválido");
  });

  it("CT01-V3: não autoriza o acesso com CPF e senha vazios", () => {
    cy.get("[data-cy=login-cpf]").should("have.value", "");
    cy.get("[data-cy=login-senha]").should("have.value", "");
    cy.get("[data-cy=login-entrar]").click();

    deveNegarAcesso("Campos Obrigatórios para login");
    // A validação é feita na tela: o formulário não chega a ser enviado.
    cy.get("@login.all").should("have.length", 0);
    cy.get("[data-cy=login-cpf]").should("have.attr", "aria-invalid", "true");
    cy.get("[data-cy=login-senha]").should("have.attr", "aria-invalid", "true");
  });

  it("RF04: o botão Sair encerra a navegação na área logada e volta à tela de login", () => {
    cy.entrarNoSistema(funcionarioAtivo);

    cy.get("[data-cy=botao-sair]").click();

    cy.location("pathname").should("eq", "/");
    cy.contains("h1", "LOGIN").should("be.visible");
    cy.get("[data-cy=login-cpf]").should("be.visible");
  });
});
