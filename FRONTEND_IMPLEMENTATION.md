## Detalhe a arquitetura de pastas, gerenciamento de estado/cache de API e controle de rotas para ADMIN e USER em um frontend React conectado ao monólito modular NestJS.

- Para conectar um frontend React ao monólito modular NestJS mantendo o mesmo rigor arquitetural do backend, a organização deve espelhar os contextos de negócio (membership, events, missions, societies, scheduling, ebd, finance, governance, diaconia, analytics), separar cache remoto de estado de UI e aplicar controle de acesso tanto nas rotas quanto na experiência de visualização (ADMIN e USER). O acesso ao sistema é exclusivo para pastores, presbíteros e diáconos com cargo vigente; visitantes e membros comungantes ou não comungantes não podem acessar.

# 1. Arquitetura de Pastas (Feature-Sliced / Alinhada ao Domínio)

web/src/
├── app/ # Bootstrap da aplicação, providers globais e roteamento
│ ├── providers/
│ │ ├── AuthProvider.tsx # Sessão do usuário, role (ADMIN | USER) e permissões
│ │ ├── QueryProvider.tsx # Configuração do cache de API (React Query)
│ │ └── ThemeProvider.tsx # Tema visual e componentes base
│ ├── router/
│ │ ├── index.tsx # Definição de rotas protegidas e públicas
│ │ ├── ProtectedRoute.tsx # Guarda de autenticação e role (ADMIN / USER)
│ │ └── route-permissions.ts # Mapeamento rota -> permissão/dashboard exigido
│ └── App.tsx
│
├── shared/ # Recursos transversais reutilizáveis entre features
│ ├── api/
│ │ ├── http-client.ts # Instância Axios/Fetch, interceptors de token e erro 401/403
│ │ └── query-keys.ts # Fábrica centralizada de chaves de cache por domínio
│ ├── types/
│ │ ├── auth.types.ts # UserSession, Role ('ADMIN' | 'USER'), permissions
│ │ └── common.types.ts # Paginação, filtros de data, CostCenter
│ ├── ui/ # Componentes visuais genéricos (DataTable, ChartCard, Modal)
│ └── utils/
│ └── formatters.ts # Moeda (BRL/USD/EUR), datas, máscaras de exibição
│
├── features/ # Módulos de domínio espelhando o NestJS
│ ├── auth/ # Login, logout, troca de senha, gestão de usuários (ADMIN)
│ ├── analytics/ # Dashboards financeiro (mensal/anual) e membresia/visitantes
│ ├── membership/ # Membros (comungantes/não-comungantes), famílias e visitantes
│ ├── governance/ # Conselho, 6 pastores, presbíteros, atas e resoluções
│ ├── diaconia/ # Assistência social e dados sensíveis da junta diaconal
│ ├── societies/ # Sociedades internas (UMP, SAF, UPA, UCP) e diretorias
│ ├── missions/ # Missionários (Brasil/exterior), sustento e cartas
│ ├── events/ # Eventos da Igreja Sede e eventos/participantes do Recanto
│ ├── scheduling/ # Escalas unificadas (diáconos, EBD, boas-vindas)
│ ├── ebd/ # Turmas, matrículas e presença da EBD
│ └── finance/ # Receitas, despesas, repasses e 5 centros de custo
│
└── main.tsx

# 2. Anatomia interna de uma feature (features/events/)

features/events/
├── api/
│ ├── church-events.api.ts # Chamadas HTTP para /events/church
│ └── recanto-events.api.ts # Chamadas HTTP para /events/recanto
├── hooks/
│ ├── useRecantoEvents.ts # Queries e mutations com cache do Recanto
│ └── useRecantoParticipants.ts # Lista de participantes, inscrição e check-in
├── components/
│ ├── RecantoEventFormModal.tsx # Formulário específico de eventos do Recanto
│ └── RecantoParticipantsTable.tsx # Gestão de inscritos e status de pagamento
├── pages/
│ ├── ChurchEventsPage.tsx
│ └── RecantoEventsPage.tsx
└── types/
└── events.types.ts # DTOs e tipos locais da feature

# 3. Gerenciamento de Estado e Cache de API

Para evitar duplicação de estado e requisições repetidas entre abas ou filtros de gráficos, divida o estado em três camadas claras:

Camada de Estado Ferramenta Recomendada Onde Aplicar Neste Sistema

Estado de Servidor / Cache TanStack Query (React Query) Dashboards mensais/anuais
listagem de membros/visitantes, eventos
do Recanto, escalas e lançamentos financeiros

Estado Global de Sessão/UI Context API + Zustand Usuário autenticado, role
(ou apenas Context para auth) (ADMIN / USER),permissões
liberadas pelo ADMIN
e filtros globais de período/centro de custo quando
compartilhados

Estado Local de Tela / Formulário React Hook Form + Zod Formulários de cadastro de
(ou estado local) visitantes pela equipe de
equipe de boas-vindas,
modais de inscrição do Recanto, abas ativas e busca local.

# 4. Boas práticas de cache com o NestJS

1. Chaves hierárquicas e por escopo: Inclua sempre filtros no queryKey — por exemplo: ['analytics', 'finance', { year: 2026, costCenter: 'RECANTO_PRESBITERIANO' }]. Se o filtro mudar, o React Query busca ou lê do cache sem sobrescrever outra visão.

2. Invalidação direcionada após mutations: Ao registrar uma inscrição paga no Recanto ou um lançamento financeiro, invalide apenas as queries afetadas (['events', 'recanto'], ['analytics', 'finance']), mantendo o restante do cache intacto.

3. Dados agregados no servidor: Os gráficos de receita/despesa mensal e anual e de membros batizados vs. visitantes devem vir pré-agregados do endpoint analytics do NestJS; o frontend apenas formata e renderiza.

# 5. Controle de Rotas e Visibilidade para ADMIN e USER

Os papéis `ADMIN` e `USER` continuam sendo papéis técnicos. A elegibilidade de acesso é validada pelo backend e exige cargo eclesiástico ativo e vigente de pastor (titular ou auxiliar), presbítero ou diácono. Visitantes, membros comungantes e não comungantes não podem acessar o sistema. A conta seed `admin` (`admin@church.com`) é mantida como exceção exclusiva de teste.

Novas contas são `ADMIN` e só podem ser criadas por convite de um ADMIN. O convite é enviado ao e-mail cadastrado de uma pessoa elegível e permite criar usuário e senha; é de uso único e expira após 48 horas. Não há cadastro público. O frontend oferece o fluxo administrativo em `/admin/usuarios` e a conclusão do convite em `/aceitar-convite`.

Em `/admin/usuarios`, ADMIN consulta todas as lideranças com cargo vigente. O
toggle envia o convite para quem ainda não possui conta; desligá-lo cancela
convites pendentes ou desativa uma conta existente. Contas suspensas e o
próprio acesso do administrador conectado não podem ser alterados por essa
tela.

Na listagem de membros e visitantes, `USER` pode consultar os cadastros; criar,
editar e excluir (inativar logicamente, preservando o histórico) são ações
exclusivas de `ADMIN`. O backend aplica a mesma restrição às operações de
escrita.

O cadastro e a manutenção de eventos são exclusivos de `ADMIN`. A listagem
permite editar eventos e cancelar eventos ativos; o cancelamento marca o evento
como `CANCELLED`, preservando o registro e seus participantes. As rotas de
criação, edição e listagem de eventos também exigem `ADMIN` no backend.

O controle deve combinar Role com permissões vindas do backend:

1. Rota Protegida por Autenticação e Papel (ProtectedRoute):

   Bloqueia acesso não autenticado redirecionando para /login.

   Exige role === 'ADMIN' em rotas administrativas sensíveis, como /admin/usuarios (convites de usuários) e áreas restritas de governança/auditoria.

2. Controle Fino para USER (route-permissions.ts):

   Usuários com papel técnico USER só podem entrar se forem pessoas elegíveis da liderança. A autorização de módulos continua sendo aplicada pelo backend; o frontend não concede acesso com base apenas na ocultação de menus.

   Se tentar acessar uma URL direta sem permissão, o ProtectedRoute exibe uma tela de acesso negado (403) ou redireciona para a primeira rota permitida.

3. Segurança Real no Backend NestJS:

   Esconder menus e rotas no React melhora a UX, mas não protege dados. O NestJS continua validando JwtAuthGuard, RolesGuard/permissões e aplicando mascaramento de dados sensíveis (dizimistas, assistência diaconal e campos missionários sensíveis) para USER.
