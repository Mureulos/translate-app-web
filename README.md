# 🌐 Translate App · Web

![Angular](https://img.shields.io/badge/Angular_19-DD0031?style=for-the-badge&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Netlify](https://img.shields.io/badge/Netlify-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

Front-end do **Translate App**: uma aplicação **Angular 19** onde o usuário traduz textos e arquivos, salva as traduções no histórico e protege a conta com verificação em duas etapas.

> 🚀 **Demo:** [mureulos-translate-app.netlify.app](https://mureulos-translate-app.netlify.app) · API: [translate-app-api-1k1x.onrender.com](https://translate-app-api-1k1x.onrender.com/health)
>
> 🔗 Back-end: [translate-app-api](https://github.com/Mureulos/translate-app-api)

## 📑 Sumário

- [Sobre o projeto](#-sobre-o-projeto)
- [Telas](#-telas)
- [Funcionalidades](#-funcionalidades)
- [Tecnologias](#-tecnologias)
- [Estrutura do projeto](#-estrutura-do-projeto)
- [Pré-requisitos](#-pré-requisitos)
- [Como rodar localmente](#-como-rodar-localmente)
- [Configuração](#-configuração)
- [Scripts](#-scripts)
- [Deploy](#-deploy)
- [Segurança](#-segurança)
- [Limitações conhecidas](#-limitações-conhecidas)
- [Projetos relacionados](#-projetos-relacionados)
- [Licença](#-licença)

## 📖 Sobre o projeto

O Translate App é dividido em dois repositórios:

```
translate-app-web (Angular)  ──HTTP/JSON──▶  translate-app-api (.NET)
                                                 ├─ PostgreSQL  → usuários, idiomas, histórico e memória de traduções
                                                 ├─ Redis       → cache de traduções
                                                 └─ IA          → Ollama (local) ou API compatível com OpenAI (Gemini)
```

Este repositório é só a interface: toda a tradução, autenticação e armazenamento acontecem na API. O layout nasceu de um desafio do [devChallenges.io](https://devchallenges.io/) e foi expandido para usar um back-end real com contas de usuário.

## 📸 Telas

**Tradução de texto**

![Tradução de texto](docs/screenshots/traducao.jpg)

**Histórico de traduções salvas**

![Histórico de traduções salvas](docs/screenshots/historico.jpg)

<details>
<summary><b>Mais telas: login e verificação em duas etapas</b></summary>

<br>

![Tela de login](docs/screenshots/login.jpg)

![Configuração do 2FA](docs/screenshots/2fa.jpg)

</details>

<sub>Prints com dados de exemplo. A chave de 2FA mostrada é fictícia.</sub>

## ✨ Funcionalidades

- **Contas de usuário:** cadastro, login e logout (o token é revogado na API, não só apagado do navegador).
- **Verificação em duas etapas (2FA):** ativação por QR Code com app autenticador e pedido do código de 6 dígitos no login.
- **Tradução de texto** com seleção de idioma de origem e destino.
- **Tradução de arquivos** `.txt`, `.pdf`, `.png`, `.jpg` e `.jpeg` (até 5 MB, limite da API).
- **Histórico:** salvar, listar e excluir traduções da própria conta.

## 💻 Tecnologias

| Categoria | Tecnologia |
|---|---|
| Linguagem | TypeScript · HTML · SCSS |
| Framework | Angular 19 (Standalone Components, Signals) |
| Estilo | Tailwind CSS |
| Componentes | PrimeNG · Angular Material / CDK · PrimeIcons |
| Reatividade e HTTP | RxJS · `HttpClient` com interceptor de autenticação |
| Outros | Swiper (carrosséis) · qrcode (QR Code do 2FA) |
| Infraestrutura | Netlify · Docker + Nginx |
| Qualidade | Prettier · Dependabot |

## 🗂 Estrutura do projeto

```
src/
├── app/
│   ├── core/           → Autenticação (serviço e interceptor), serviços de API, tokens e tipos
│   ├── features/
│   │   ├── login/      → Login e cadastro
│   │   └── dashboard/  → Tradução, seletor de idiomas, histórico e configurações de 2FA
│   └── shared/         → Componentes e utilitários compartilhados
├── environments/       → URL da API (baseUrl)
scripts/set-env.mjs     → Gera o environment.ts a partir da variável API_URL no build
netlify.toml            → Build, rotas da SPA e cabeçalhos de segurança do Netlify
```

## 🧰 Pré-requisitos

- [Node.js](https://nodejs.org/) 20 ou 22 e npm
- A [translate-app-api](https://github.com/Mureulos/translate-app-api) rodando (por padrão em `http://localhost:8080`)
- Opcional: Docker

## 🚀 Como rodar localmente

1. Clone o repositório:
   ```bash
   git clone https://github.com/Mureulos/translate-app-web.git
   cd translate-app-web
   ```
2. Instale as dependências:
   ```bash
   npm ci
   ```
3. Suba a API (veja o README dela) e inicie o front:
   ```bash
   npm start
   ```

A aplicação fica em `http://localhost:4200`. A API já libera essa origem no CORS por padrão.

### Com Docker

O `Dockerfile` faz o build com Node e serve os arquivos com Nginx:

```bash
docker build -t translate-app-web .
docker run -p 80:80 translate-app-web
```

A aplicação fica em `http://localhost`. Lembre de incluir essa origem em `Cors__AllowedOrigins` na API.

## 🔧 Configuração

O front só precisa saber onde está a API:

| Onde | Variável | Descrição | Padrão |
|---|---|---|---|
| `src/environments/environment*.ts` | `baseUrl` | URL base da API, terminando em `/api/` | `http://localhost:8080/api/` |
| Build (ex.: Netlify) | `API_URL` | Se definida, `scripts/set-env.mjs` grava esse valor no `environment.ts` antes do build | — |

## 📜 Scripts

```bash
npm start         # servidor de desenvolvimento em http://localhost:4200
npm run build     # build de produção em dist/translate-app/browser
npm run watch     # build contínuo em modo desenvolvimento
API_URL=https://minha-api.onrender.com/api/ node scripts/set-env.mjs   # aponta o build para outra API
```

## 🚢 Deploy

O front roda no plano gratuito do [Netlify](https://www.netlify.com), já configurado no [`netlify.toml`](netlify.toml):

1. Importe o repositório no Netlify.
2. Crie a variável de ambiente `API_URL` com a URL pública da API (hoje: `https://translate-app-api-1k1x.onrender.com/api/`).
3. O build roda `node scripts/set-env.mjs && npm run build` e publica `dist/translate-app/browser` (Node 22).

A app é publicada como SPA (sem SSR): todas as rotas voltam para o `index.html`. Depois do deploy, adicione a URL do Netlify em `Cors__AllowedOrigins` na API.

## 🔒 Segurança

- **2FA:** depois de entrar, clique em **2FA** no topo, leia o QR Code com um app autenticador e confirme o código.
- **Sessão:** o token expira em 60 minutos e o *Log out* revoga o token na API.
- **Cabeçalhos** (CSP, HSTS, anti-clickjacking, Permissions-Policy) definidos no `netlify.toml`. Se a API sair do Render, ajuste o `connect-src` da CSP.
- **Dependências:** Dependabot semanal.

Detalhes do lado da API: [docs/SEGURANCA.md](https://github.com/Mureulos/translate-app-api/blob/master/docs/SEGURANCA.md).

## 🚧 Limitações conhecidas

- **Angular 19 está fora de suporte.** Os avisos restantes do `npm audit` só se resolvem atualizando Angular e PrimeNG para a versão atual.
- **Cold start da API:** no plano gratuito do Render, a primeira requisição após um tempo parada demora cerca de 1 minuto.
- **Tradução de imagens e PDFs** depende do OCR da API, que ainda não está disponível no deploy.
- **Sem testes unitários** por enquanto.

## 🔗 Projetos relacionados

- [translate-app-api](https://github.com/Mureulos/translate-app-api): API em .NET que faz as traduções, autenticação e armazenamento.

## 📄 Licença

Projeto de estudo, distribuído sob a licença **MIT**.
