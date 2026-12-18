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

O acesso é permitido somente a pastores, presbíteros e diáconos com cargo
vigente. Visitantes, membros comungantes e não comungantes não podem entrar no
sistema. Não existe conta seed nem exceção de autenticação para usuário
administrador sem vínculo eclesiástico.

Novas contas são sempre `ADMIN` e só podem ser criadas por convite: um ADMIN
seleciona uma liderança elegível em `/admin/usuarios`, e a pessoa recebe um
link no e-mail cadastrado para definir usuário e senha. O convite expira em 48
horas. A rota pública `/aceitar-convite` conclui a criação da conta; não existe
cadastro público. O backend valida a elegibilidade no login, na renovação de
token e em cada requisição protegida.

Em `/admin/usuarios`, ADMIN consulta todas as lideranças com cargo vigente.
O toggle envia o convite por e-mail quando a pessoa ainda não tem conta;
desligá-lo cancela convites pendentes ou desativa uma conta já criada. Contas
suspensas e o próprio acesso do administrador conectado não podem ser
reativados/desativados por essa tela.

O cadastro de pessoas (`/membros/novo`) e o de eventos (`/eventos/novo`) também
são restritos a `ADMIN`. O backend aplica a mesma restrição ao endpoint de
criação de pessoas. Na listagem de pessoas, somente `ADMIN` pode editar ou
excluir cadastros; a exclusão usa a inativação lógica existente para preservar
o histórico. Na listagem de eventos, `ADMIN` pode editar e cancelar; cancelar
marca o evento como cancelado sem apagar o registro nem seus participantes.
