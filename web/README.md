# Church Management Web

Frontend React + TypeScript do sistema de gestão da igreja. A aplicação usa
Tailwind CSS junto a estilos SCSS, TanStack Query para cache de dados remotos e
React Context para sessão e papel do usuário.

## Desenvolvimento local

```bash
cd web
npm install
cp .env.example .env
npm run dev
```

O Vite inicia em `http://localhost:5173` e encaminha chamadas `/api` para o
backend em `http://localhost:8080`. Para outra URL, ajuste `VITE_API_URL` no
arquivo `.env`; a URL deve incluir o prefixo da API, como `/api/v1`.

## Qualidade

```bash
npm run lint
npm run format:check
npm run build
```

Use `npm run format` para aplicar o Prettier. O build executa primeiro a
verificação de tipos TypeScript e depois gera os arquivos estáticos em `dist/`.

## Acesso

O painel e a área de membros estão disponíveis para `ADMIN` e `USER`. As áreas
financeira, eventos e escalas são exibidas somente para `ADMIN`, de acordo com
as permissões aplicadas pelos endpoints NestJS. A validação no frontend melhora
a navegação, mas a autorização efetiva permanece no backend.

O cadastro de pessoas (`/membros/novo`) e o de eventos (`/eventos/novo`) também
são restritos a `ADMIN`. O backend aplica a mesma restrição ao endpoint de
criação de pessoas.
