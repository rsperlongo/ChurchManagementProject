# Desenvolvimento orientado por especificações

| Funcionalidade | Especificação | Plano | Tarefas |
| --- | --- | --- | --- |
| 001 · Acesso da liderança | [Requisitos](001-acesso-lideranca/spec.md) | [Plano técnico](001-acesso-lideranca/plan.md) | [Verificação](001-acesso-lideranca/tasks.md) |

## Como criar uma funcionalidade

1. Copie a pasta [templates](templates/) para `specs/NNN-nome-curto/`, usando o próximo número disponível. Inclua a pasta no índice acima.
2. Em [spec.md](templates/spec.md), descreva o objetivo, os limites e os critérios de aceitação antes de escolher a solução.
3. Em [plan.md](templates/plan.md), vincule cada requisito aos componentes afetados e à estratégia de teste. Registre decisões compartilhadas em [ADRs](../docs/architecture/adr/).
4. Em [tasks.md](templates/tasks.md), divida o plano em tarefas verificáveis. Identifique o critério atendido e registre a evidência ao concluir cada tarefa.
5. Quando o comportamento mudar, revise os três arquivos e os testes na mesma alteração. Guarde guias e relatórios em [docs](../docs/README.md).
