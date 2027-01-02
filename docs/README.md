# Documentação

Para alterar um comportamento do sistema, comece pelas [especificações](../specs/README.md). Os caminhos em comandos e em texto simples partem da raiz do repositório, salvo indicação local.

## Desenvolvimento e operação

- [Início rápido](guides/QUICKSTART.md) e [checklist de configuração](guides/SETUP_CHECKLIST.md)
- [API](../backend/README.md) e [aplicação web](../web/README.md)
- [Backup e restauração](guides/BACKUP.md)
- [Homologação no Azure com TLS](guides/AZURE_HOMOLOGATION_TLS.md)

## Arquitetura

- [ADR 001 — Domínios, permissões e dados](architecture/adr/ADR-001.md)
- [ADR 002 — Missões e sociedades internas](architecture/adr/ADR-002.md)
- [Estrutura do projeto](architecture/PROJECT_STRUCTURE.md)
- [Organização proposta do backend](architecture/STRUCTURE_CODE.md) e [comunicação entre módulos](architecture/INTERNAL_ANATOMY.md)
- [Frontend, cache e rotas](architecture/FRONTEND_IMPLEMENTATION.md)
- [Esquema de referência](architecture/DATABASE_SCHEMA.md)

## Relatórios históricos

Os relatórios registram o estado observado em cada entrega. Consulte as migrações, o código e os testes para verificar o comportamento atual.

- [Modelagem de dados](reports/DATABASE_MODELING_REPORT.md)
- [Backend](reports/BACKEND_IMPLEMENTATION_REPORT.md)
- [Autenticação](reports/AUTH_IMPLEMENTATION_COMPLETE.md)
- [Validação do ambiente](reports/ENVIRONMENT_VALIDATION_REPORT.md)
- [Implantação](reports/DEPLOYMENT_SUCCESS.md)
