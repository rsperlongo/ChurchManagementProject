# Estrutura proposta para o backend

```text
src/
├── shared/                               # Núcleo compartilhado (Shared Kernel) e infraestrutura transversal
│   ├── domain/                           # Classes base de DDD (Entity, AggregateRoot, ValueObject, DomainEvent)
│   ├── infrastructure/                   # Prisma/TypeORM, EventEmitter (EventBus interno), Logger, AuditLog
│   ├── security/                         # Guards globais, Decorators (@Roles, @Scopes), Contexto do usuário
│   └── filters/                          # Exception Filters globais (mapeamento DomainError -> HTTP)
│
├── modules/                              # Bounded Contexts (Módulos de Domínio)
│   ├── iam/                              # Identidade, Acesso (RBAC: ADMIN/USER) e Auditoria
│   ├── membership/                       # Membresia (Comungantes, Não-Comungantes), Famílias e Visitantes
│   ├── governance/                       # Conselho (6 Pastores + Presbíteros), Atas e Resoluções
│   ├── diaconia/                         # Junta Diaconal e Assistência Social (dados sigilosos)
│   ├── events/                           # Gestão de Eventos (Escopo: IGREJA vs. RECANTO PRESBITERIANO)
│   ├── scheduling/                       # Motor unificado de Escalas (Diáconos, EBD, Boas-Vindas)
│   ├── ebd/                              # Escola Bíblica Dominical (Turmas, Matrículas, Frequência)
│   ├── finance/                          # Receitas (Dízimos/Ofertas), Despesas e Centros de Custo
│   └── analytics/                        # Read Models (CQRS) para Dashboards Financeiros e de Membresia
│
├── app.module.ts                         # Composição raiz dos módulos
└── main.ts                               # Bootstrap da aplicação
```
