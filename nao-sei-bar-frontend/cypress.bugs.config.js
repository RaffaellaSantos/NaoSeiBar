const { defineConfig } = require("cypress");
const base = require("./cypress.config");

// Suíte de defeitos conhecidos: cada teste verifica o comportamento esperado
// pelo Plano de Teste em um ponto onde havia bug aberto no Bug Report.
// Os bugs foram corrigidos: a suíte serve de regressão e deve passar inteira.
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
    // Espera menor: a suíte foi criada para evidenciar falhas rapidamente.
    defaultCommandTimeout: 6000,
  },
});
