# 001 · Acesso da liderança

Especificação retrospectiva baseada nos testes do backend.

Como administrador, quero conceder e revogar acesso para que as contas acompanhem a vigência dos cargos de liderança.

Fora do escopo — Renovação de sessão e recuperação de senha.

## RF01 — Verificar elegibilidade

- CA01 — Dada uma conta ativa vinculada a uma pessoa com cargo elegível vigente, a verificação de elegibilidade permite o acesso.
- CA02 — Sem cargo elegível vigente, a verificação nega acesso mesmo com a conta ativa. A exceção para o administrador de teste sem vínculo exige habilitação explícita.

## RF02 — Gerenciar o acesso

- CA03 — Ao habilitar um líder disponível para convite, o sistema envia o convite.
- CA04 — Ao revogar o acesso de uma conta existente, o sistema desativa o acesso e expira os convites pendentes.

[Plano](plan.md) · [Tarefas](tasks.md)
