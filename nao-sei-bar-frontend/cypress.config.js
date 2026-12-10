const { defineConfig } = require("cypress");

// Suíte principal: fluxos críticos de interface. Todos os testes devem passar.
// A suíte de defeitos conhecidos fica em cypress.bugs.config.js.
module.exports = defineConfig({
  reporter: "cypress-mochawesome-reporter",
  reporterOptions: {
    reportDir: "cypress/reports/fluxos",
    reportPageTitle: "Não Sei Bar — Testes de Interface (fluxos críticos)",
    charts: true,
    embeddedScreenshots: true,
    inlineAssets: true,
  },
  e2e: {
    baseUrl: process.env.CYPRESS_BASE_URL || "http://localhost:3000",
    specPattern: "cypress/e2e/fluxos/**/*.cy.js",
    supportFile: "cypress/support/e2e.js",
    // Next.js em modo dev compila cada página no primeiro acesso: o tempo
    // máximo de espera das asserções é maior, mas nenhuma espera é fixa.
    defaultCommandTimeout: 10000,
    viewportWidth: 1366,
    viewportHeight: 768,
    video: false,
    retries: { runMode: 0, openMode: 0 },
    // URL da API usada para preparar e conferir dados (cy.request).
    // Deve ser a mesma que o frontend usa (NEXT_PUBLIC_API_URL).
    expose: {
      apiUrl: process.env.NSB_API_URL || "http://localhost:5105",
    },
    setupNodeEvents(on, config) {
      require("cypress-mochawesome-reporter/plugin")(on);
      return config;
    },
  },
});
