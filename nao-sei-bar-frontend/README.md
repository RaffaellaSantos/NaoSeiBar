# Não Sei Bar — Frontend

Interface web do **Não Sei Bar (NSB)**, feita com **Next.js 15**, React 19, Material UI e Tailwind CSS. Consome a NSB API (`nao-sei-bar-backend/NSB-API`) e oferece hoje três fluxos:

1. **Login** do funcionário por CPF e senha (`/`).
2. **Consulta de produtos** do estoque, com busca por nome e detalhe do lote (`/produtos`).
3. **Cadastro de produto** pelo modal "Cadastrar produto" (`/produtos`).

A descrição da API, dos testes do backend e da documentação de qualidade está no [README principal](../README.md).

---

## Como executar

Pré-requisitos: **Node.js 20+** e npm, com a API rodando (ver [Como executar o projeto localmente](../README.md#como-executar-o-projeto-localmente)).

```bash
npm ci
npm run dev   # http://localhost:3000
```

A URL da API vem da variável `NEXT_PUBLIC_API_URL`, com o padrão `http://localhost:5105` ([`src/app/constants/Constants.ts`](src/app/constants/Constants.ts)).

| Script | O que faz |
| :--- | :--- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` / `npm start` | Build de produção e servidor de produção |
| `npm run lint` | ESLint (configuração do Next.js) |
| `npm run test:e2e` | Testes de interface Cypress: fluxos críticos (25 testes) |
| `npm run test:e2e:bugs` | Testes de interface Cypress: regressão dos bugs corrigidos (9 testes) |
| `npm run cy:open` | Cypress em modo interativo |

---

## Testes de interface (Cypress)

O frontend é testado com **Cypress 16** (testes E2E). Os testes usam o sistema real: a tela no navegador, a API e o banco MySQL. Por isso a API e o frontend precisam estar rodando antes de executar os testes.

```bash
npx cypress install     # uma vez: baixa o binário do Cypress
npm run test:e2e        # fluxos críticos
npm run test:e2e:bugs   # defeitos conhecidos (regressão)
```

| Pasta / arquivo | Conteúdo |
| :--- | :--- |
| [`cypress/e2e/fluxos/`](cypress/e2e/fluxos) | Autenticação, cadastro de produto e consulta de produtos |
| [`cypress/e2e/bugs-abertos/`](cypress/e2e/bugs-abertos) | Bugs do Bug Report (BUG001–003, 005, 006, 010) e defeitos achados pela automação (NOVO-01, NOVO-02), todos corrigidos |
| [`cypress/support/`](cypress/support) | Comandos customizados (login, cadastro pela API, preenchimento do modal) e geração de massa de dados |
| [`cypress/reports/`](cypress/reports) | Relatório HTML (mochawesome) e log da última execução de cada suíte |
| [`cypress.config.js`](cypress.config.js) / [`cypress.bugs.config.js`](cypress.bugs.config.js) | Configuração de cada suíte |

Os elementos da tela usados pelos testes têm atributos `data-cy`. Ao alterar a interface, mantenha esses atributos para não quebrar os testes.

Para usar outros endereços, defina `CYPRESS_BASE_URL` (frontend) e `NSB_API_URL` (API usada pelos testes para preparar dados).

Mais detalhes, como pré-requisitos, boas práticas e a evidência de execução, estão na seção [Testes de Interface (Cypress)](../README.md#testes-de-interface-cypress) do README principal. A ligação de cada teste ao caso de teste manual e ao bug está em [docs/rastreabilidade-testes-ui.md](../docs/rastreabilidade-testes-ui.md).
