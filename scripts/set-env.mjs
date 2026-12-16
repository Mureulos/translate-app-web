// Gera src/environments/environment.ts no build de produção a partir da variável API_URL.
// Uso (ex.: no Netlify): API_URL=https://minha-api.onrender.com/api/ node scripts/set-env.mjs
import { writeFileSync } from 'node:fs';

const apiUrl = process.env.API_URL;

if (!apiUrl) {
  console.log('API_URL não definida: mantendo src/environments/environment.ts como está.');
  process.exit(0);
}

const baseUrl = apiUrl.endsWith('/') ? apiUrl : `${apiUrl}/`;
const content = `export const environment = {\n    baseUrl: '${baseUrl}'\n};\n`;

writeFileSync(new URL('../src/environments/environment.ts', import.meta.url), content);
console.log(`environment.ts gerado com baseUrl = ${baseUrl}`);
