const { defineConfig } = require("cypress");
const base = require("./cypress.config");

// Suíte de defeitos conhecidos: cada teste verifica o comportamento esperado
// pelo Plano de Teste em um ponto onde há bug aberto no Bug Report.
// Enquanto o bug não for corrigido, o teste FALHA de propósito.
module.exports = defineConfig({
  ...base,
  reporterOptions: {
    ...base.reporterOptions,
    reportDir: "cypress/reports/bugs-abertos",
    reportPageTitle: "Não Sei Bar — Testes de Interface (defeitos conhecidos)",
  },
  e2e: {
    ...base.e2e,
    specPattern: "cypress/e2e/bugs-abertos/**/*.cy.js",
    // Os testes desta suíte falham enquanto o bug existir: espera menor para
    // a falha aparecer mais rápido.
    defaultCommandTimeout: 6000,
  },
});
