# Regras de Ouro de Comunicação entre Módulos
1. Para impedir que o monólito degenere em um Big Ball of Mud (código espaguete):

2. Encapsulamento via contracts/: Nenhum módulo pode importar repositórios ou entidades internas de outro módulo. Se o módulo ebd precisa verificar a escala de um professor, ele injeta apenas SchedulingFacade exposto em src/modules/scheduling/contracts/.

3. Comunicação Assíncrona por Domain Events (@nestjs/event-emitter):

3. Quando uma inscrição paga é confirmada em events (escopo RECANTO), o domínio emite RecantoInscriptionPaidEvent.

4. O módulo finance escuta esse evento e cria automaticamente uma receita no Centro de Custo RECANTO_PRESBITERIANO.

5. O módulo analytics escuta o mesmo evento para atualizar os gráficos de receita anual.

6. Fronteiras de Linting (ESLint): Configure eslint-plugin-boundaries (ou Nx Module Boundaries) para que o build falhe automaticamente caso qualquer arquivo importe diretamente de ../outro-modulo/domain ou ../outro-modulo/infrastructure.

# Anatomia Interna de Cada Módulo (Clean Architecture + DDD)
Cada diretório dentro de src/modules/<contexto> segue uma estrutura em camadas concêntricas, onde as dependências apontam sempre para o centro (domain/):

src/
├── shared/
│   ├── domain/                           # AggregateRoot, Entity, ValueObject, DomainEvent
│   ├── infrastructure/                   # Prisma, EventBus, Logger, AuditLog
│   ├── security/                         # Guards RBAC (ADMIN/USER), MaskingInterceptor (LGPD/Missões)
│   └── filters/                          # Exception Filters
│
├── modules/
│   ├── iam/                              # Identidade, RBAC (ADMIN, USER) e Auditoria
│   ├── membership/                       # Pessoas, Famílias, Membros (Comungantes/Não-Comungantes) e Visitantes
│   ├── governance/                       # Conselho (6 Pastores + Presbíteros), Atas, Resoluções e Conselheiros de Sociedades
│   ├── diaconia/                         # Junta Diaconal e Assistência Social
│   ├── societies/                        # [NOVO] Sociedades Internas (UMP, SAF, UPA, UCP), Sócios e Diretorias
│   ├── missions/                         # [NOVO] Missionários (Brasil/Mundo), Campos, Acordos de Sustento e Cartas
│   ├── events/                           # Eventos (Escopo: CHURCH vs. RECANTO + vínculo opcional com Sociedade)
│   ├── scheduling/                       # Motor unificado de Escalas (Diáconos, EBD, Boas-Vindas)
│   ├── ebd/                              # Escola Bíblica Dominical (Turmas, Matrículas e Frequência)
│   ├── finance/                          # Receitas, Despesas, Repasses Missionários e 5 Centros de Custo
│   └── analytics/                        # Read Models para Dashboards (Financeiro, Membresia, Missões e Sociedades)
│
├── app.module.ts
└── main.ts

Detalhamento Interno dos Novo Módulos

src/modules/missions/
├── domain/
│   ├── entities/
│   │   ├── missionary.entity.ts          # Dados do missionário, país/região, flag de segurança
│   │   └── support-commitment.entity.ts  # Valor acordado, moeda (BRL/USD/EUR), dia de repasse
│   ├── value-objects/
│   │   └── mission-field-scope.vo.ts     # 'NATIONAL' | 'INTERNATIONAL'
│   ├── events/
│   │   └── missionary-disbursement-due.event.ts
│   └── repositories/
│       └── missionary.repository.interface.ts
├── application/
│   ├── commands/
│   │   ├── register-missionary/
│   │   └── record-support-disbursement/  # Registra envio e dispara evento para o Financeiro
│   └── queries/
│       └── get-missions-summary/         # Visão Brasil vs. Mundo para dashboard
├── infrastructure/
│   ├── persistence/
│   └── controllers/
│       └── missions.controller.ts
├── contracts/
│   └── missions.facade.ts
└── missions.module.ts