# Plano técnico de acesso da liderança

[Especificação](spec.md) · [Tarefas](tasks.md) · [Relatório histórico](../../docs/reports/AUTH_IMPLEMENTATION_COMPLETE.md)

## Componentes

- RF01 — Aplicar as [regras de elegibilidade](../../backend/src/modules/auth/auth.rules.ts) no [serviço de autenticação](../../backend/src/modules/auth/auth.service.ts). Verificar separadamente a exceção de teste para evitar que ela se estenda a outros administradores.
- RF02 — Restringir a alteração de acesso a administradores no [controlador](../../backend/src/modules/auth/auth.controller.ts). No serviço, tratar o envio de convite e a revogação, incluindo convites ainda válidos.

## Validação

Na pasta `backend/`, execute as três suítes vinculadas nas [tarefas](tasks.md). Todos os casos devem passar.

```sh
npm test -- --watchman=false --runInBand 'auth\.(access\.service|service|rules)\.spec'
```
