# 🌐 Translate App Web

![Angular](https://img.shields.io/badge/Angular-DD0031?style=for-the-badge&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)

## 📖 Descrição do Projeto

O **Translate App Web** é o front-end da aplicação de tradução. Ele consome a [Translate App API](https://github.com/Mureulos/translate-app-api) para que usuários autenticados traduzam textos e arquivos, além de salvar, listar e gerenciar o próprio histórico de traduções.

O projeto tem origem no desafio do [devChallenges.io](https://devchallenges.io/) e foi expandido para se integrar a um back-end real com autenticação.

## ✨ Funcionalidades do Projeto

- **Autenticação**: Login integrado à API, com uso de JWT (JSON Web Tokens).
- **Tradução de Texto**: Tradução de textos entre idiomas, processada pela API.
- **Tradução de Arquivos**: Envio de arquivos de texto, com extração e tradução do conteúdo.
- **Histórico de Traduções**: Salvar, listar e excluir traduções vinculadas à conta do usuário.

## 💻 Tecnologias e Linguagens

- TypeScript
- HTML e SCSS

## 🛠 Bibliotecas e Frameworks

- **Angular 19** (Signals, Standalone Components, SSR): Base da aplicação.
- **Tailwind CSS**: Estilização utilitária.
- **PrimeNG** e **Angular Material**: Componentes de interface.
- **RxJS**: Programação reativa e chamadas HTTP.
- **Swiper**: Carrosséis.

## 🗂 Estrutura do Projeto

```
src/app
├── core       # Autenticação, tokens, tipos e serviços
├── features   # Páginas: login e dashboard
└── shared     # Componentes e utilitários compartilhados
```

## ⚙️ Pré-requisitos e Instalação

- [Node.js](https://nodejs.org/) 20+ e npm
- A [Translate App API](https://github.com/Mureulos/translate-app-api) em execução (por padrão em `http://localhost:8080`)
- Opcional: Docker

**Passo a passo da instalação:**

1. Clone o repositório:
   ```bash
   git clone <URL_DO_REPOSITORIO>
   cd translate-app
   ```
2. Instale as dependências:
   ```bash
   npm ci
   ```
3. Se necessário, ajuste a URL da API em `src/environments/` (`baseUrl`, padrão `http://localhost:8080/api/`).


## ☁️ Deploy gratuito (Netlify)

O `netlify.toml` já está configurado. No Netlify, importe o repositório e crie a variável de ambiente `API_URL` com a URL pública da API (ex.: `https://translate-app-api.onrender.com/api/`). No build, `scripts/set-env.mjs` grava essa URL em `src/environments/environment.ts`.

## 🔒 Segurança

- **Verificação em duas etapas (2FA):** depois de entrar, clique em **2FA** no topo, leia o QR Code com um app autenticador e confirme o código. Nos próximos logins o app pede o código de 6 dígitos.
- **Logout de verdade:** o botão *Log out* revoga o token na API, não só apaga do navegador. A sessão expira sozinha em 60 minutos.
- **Cabeçalhos de segurança** (CSP, HSTS, anti-clickjacking) definidos no `netlify.toml`. Se a API sair do Render, ajuste o `connect-src` da CSP.
- **Dependências:** Dependabot semanal. Pendente: atualizar o Angular 19 (fora de suporte) para a versão atual, porque os avisos restantes do `npm audit` só se resolvem com essa troca de versão major.

Detalhes do lado da API: `docs/SEGURANCA.md` no repositório `translate-app-api`.

## 🚀 Instruções de Uso

Ambiente de desenvolvimento:
```bash
npm start
```
A aplicação estará disponível em `http://localhost:4200`.

Outros comandos:
```bash
npm run build   # build de produção em dist/translate-app/browser
npm test        # testes unitários
```

**Com Docker** (build com Node e servido via Nginx):
```bash
docker build -t translate-app-web .
docker run -p 80:80 translate-app-web
```

O deploy também está configurado para o Netlify (`netlify.toml`).

## 📚 Documentação

- [Angular](https://angular.dev/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [PrimeNG](https://primeng.org/)
- [Translate App API](https://github.com/Mureulos/translate-app-api)

## 📄 Licença

Este projeto é destinado a uso educacional e não comercial, sendo distribuído sob a licença **MIT**.
