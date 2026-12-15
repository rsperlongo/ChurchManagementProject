## Detalhe a arquitetura de pastas, gerenciamento de estado/cache de API e controle de rotas para ADMIN e USER em um frontend React conectado ao monólito modular NestJS.

- Para conectar um frontend React ao monólito modular NestJS mantendo o mesmo rigor arquitetural do backend, a organização deve espelhar os contextos de negócio (membership, events, missions, societies, scheduling, ebd, finance, governance, diaconia, analytics), separar cache remoto de estado de UI e aplicar controle de acesso tanto nas rotas quanto na experiência de visualização (ADMIN e USER).

# 1. Arquitetura de Pastas (Feature-Sliced / Alinhada ao Domínio)
web/src/
├── app/                                # Bootstrap da aplicação, providers globais e roteamento
│   ├── providers/
│   │   ├── AuthProvider.tsx            # Sessão do usuário, role (ADMIN | USER) e permissões
│   │   ├── QueryProvider.tsx           # Configuração do cache de API (React Query)
│   │   └── ThemeProvider.tsx           # Tema visual e componentes base
│   ├── router/
│   │   ├── index.tsx                   # Definição de rotas protegidas e públicas
│   │   ├── ProtectedRoute.tsx          # Guarda de autenticação e role (ADMIN / USER)
│   │   └── route-permissions.ts        # Mapeamento rota -> permissão/dashboard exigido
│   └── App.tsx
│
├── shared/                             # Recursos transversais reutilizáveis entre features
│   ├── api/
│   │   ├── http-client.ts              # Instância Axios/Fetch, interceptors de token e erro 401/403
│   │   └── query-keys.ts               # Fábrica centralizada de chaves de cache por domínio
│   ├── types/
│   │   ├── auth.types.ts               # UserSession, Role ('ADMIN' | 'USER'), permissions
│   │   └── common.types.ts             # Paginação, filtros de data, CostCenter
│   ├── ui/                             # Componentes visuais genéricos (DataTable, ChartCard, Modal)
│   └── utils/
│       └── formatters.ts               # Moeda (BRL/USD/EUR), datas, máscaras de exibição
│
├── features/                           # Módulos de domínio espelhando o NestJS
│   ├── auth/                           # Login, logout, troca de senha, gestão de usuários (ADMIN)
│   ├── analytics/                      # Dashboards financeiro (mensal/anual) e membresia/visitantes
│   ├── membership/                     # Membros (comungantes/não-comungantes), famílias e visitantes
│   ├── governance/                     # Conselho, 6 pastores, presbíteros, atas e resoluções
│   ├── diaconia/                       # Assistência social e dados sensíveis da junta diaconal
│   ├── societies/                      # Sociedades internas (UMP, SAF, UPA, UCP) e diretorias
│   ├── missions/                       # Missionários (Brasil/exterior), sustento e cartas
│   ├── events/                         # Eventos da Igreja Sede e eventos/participantes do Recanto
│   ├── scheduling/                     # Escalas unificadas (diáconos, EBD, boas-vindas)
│   ├── ebd/                            # Turmas, matrículas e presença da EBD
│   └── finance/                        # Receitas, despesas, repasses e 5 centros de custo
│
└── main.tsx

# 2. Anatomia interna de uma feature (features/events/)

features/events/
├── api/
│   ├── church-events.api.ts            # Chamadas HTTP para /events/church
│   └── recanto-events.api.ts           # Chamadas HTTP para /events/recanto
├── hooks/
│   ├── useRecantoEvents.ts             # Queries e mutations com cache do Recanto
│   └── useRecantoParticipants.ts       # Lista de participantes, inscrição e check-in
├── components/
│   ├── RecantoEventFormModal.tsx       # Formulário específico de eventos do Recanto
│   └── RecantoParticipantsTable.tsx    # Gestão de inscritos e status de pagamento
├── pages/
│   ├── ChurchEventsPage.tsx
│   └── RecantoEventsPage.tsx
└── types/
    └── events.types.ts                 # DTOs e tipos locais da feature

# 3. Gerenciamento de Estado e Cache de API

Para evitar duplicação de estado e requisições repetidas entre abas ou filtros de gráficos, divida o estado em três camadas claras:

Camada de Estado                    Ferramenta Recomendada           Onde Aplicar Neste Sistema

Estado de Servidor / Cache          TanStack Query (React Query)       Dashboards mensais/anuais
                                                                       listagem de membros/visitantes, eventos  
                                                                       do Recanto, escalas e lançamentos financeiros 

Estado Global de Sessão/UI          Context API + Zustand              Usuário autenticado, role
                                    (ou apenas Context para auth)      (ADMIN / USER),permissões      
                                                                       liberadas pelo ADMIN 
                                                                       e filtros globais de período/centro de custo quando
                                                                       compartilhados

Estado Local de Tela / Formulário   React Hook Form + Zod              Formulários de cadastro de 
                                    (ou estado local)                  visitantes pela equipe de
                                                                       equipe de boas-vindas,
                                                                       modais de inscrição do Recanto, abas ativas e busca local.

# 4. Boas práticas de cache com o NestJS
  1. Chaves hierárquicas e por escopo: Inclua sempre filtros no queryKey — por exemplo: ['analytics', 'finance', { year: 2026, costCenter: 'RECANTO_PRESBITERIANO' }]. Se o filtro mudar, o React Query busca ou lê do cache sem sobrescrever outra visão.

  2. Invalidação direcionada após mutations: Ao registrar uma inscrição paga no Recanto ou um lançamento financeiro, invalide apenas as queries afetadas (['events', 'recanto'], ['analytics', 'finance']), mantendo o restante do cache intacto.

  3. Dados agregados no servidor: Os gráficos de receita/despesa mensal e anual e de membros batizados vs. visitantes devem vir pré-agregados do endpoint analytics do NestJS; o frontend apenas formata e renderiza.

# 5. Controle de Rotas e Visibilidade para ADMIN e USER

Como o sistema possui apenas dois papéis base (ADMIN e USER), mas o ADMIN cadastra vários usuários com permissões de visualização de dashboards e ações operacionais pontuais, o controle deve combinar Role com Permissões/Escopos vindos do backend no login:
  1. Rota Protegida por Autenticação e Papel (ProtectedRoute):

     Bloqueia acesso não autenticado redirecionando para /login.

     Exige role === 'ADMIN' em rotas administrativas sensíveis, como /admin/users (cadastro de usuários e gestão de permissões) e áreas restritas de governança/auditoria.
  
  2. Controle Fino para USER (route-permissions.ts):
     
     Um usuário USER pode ter acesso ao dashboard financeiro, apenas ao dashboard de membresia/visitantes, ou à operação da equipe de boas-vindas/escalas.

     Se tentar acessar uma URL direta sem permissão, o ProtectedRoute exibe uma tela de acesso negado (403) ou redireciona para a primeira rota permitida.

  3. Segurança Real no Backend NestJS:
     
     Esconder menus e rotas no React melhora a UX, mas não protege dados. O NestJS continua validando JwtAuthGuard, RolesGuard/permissões e aplicando mascaramento de dados sensíveis (dizimistas, assistência diaconal e campos missionários sensíveis) para USER.


