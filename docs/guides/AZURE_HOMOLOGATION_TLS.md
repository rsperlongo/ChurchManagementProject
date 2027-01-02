# Homologação no Azure Container Apps com PostgreSQL TLS

Os manifests `postgres-tls.yaml`, `api-tls.yaml` e `web-tls.yaml` descrevem o
PostgreSQL, a API e o frontend. Senhas e certificados TLS estão no Key Vault
`church-key-vault`; os manifests usam referências com identidade gerenciada.

## Itens que precisam ser preparados no Azure

1. Confirme que o resource group e o Container Apps Environment indicados nos
   três manifests existem e estão na assinatura Azure correta.
2. Implante `infra/azure-files-for-container-apps.bicep` no resource group
   `church-homolog`, passando um nome globalmente único para a nova Storage
   Account. O Bicep cria um file share Azure Files novo e registra no Environment
   existente o storage `church-management-pgdata`. O Environment já tem um
   storage `pgdata` ligado ao PostgreSQL existente; o novo nome mantém os dados
   isolados. A quota padrão configurada é 100 GiB.
3. A CI publica as imagens no GHCR. O frontend já foi criado com a imagem
   `latest`, e sua revisão está saudável.
4. O secret `ghcr-pull-token` já está no Key Vault. A API está configurada para
   GHCR sem remover o ACR existente. API e frontend têm leitura desse secret
   somente por suas identidades gerenciadas; o token não está nos manifests.
5. Os secrets `postgres-password`, `db-password`, `db-host`, `db-name`,
   `db-username`, `jwt-secret`, `jwt-refresh-secret`, `pg-ca-crt`,
   `pg-server-crt` e `pg-server-key` já foram criados no Key Vault. A senha do
   PostgreSQL foi gerada e compartilhada entre `postgres-password` e
   `db-password`; os dois JWT secrets foram gerados independentemente.
6. O certificado PostgreSQL foi emitido com `DNS:church-management-db-hml` no
   SAN, além dos nomes do app PostgreSQL existente. `pg-ca-key` fica guardada no
   Key Vault e não é montada nos containers.
7. A API usa sua identidade de sistema; o PostgreSQL novo usa a identidade
   `church-hml-kv-reader`. Cada identidade recebeu leitura apenas dos secrets
   necessários. A identidade do usuário recebeu Key Vault Secrets Officer no
   escopo do vault para provisionar os valores.
8. O PostgreSQL novo iniciou e as migrations de produção foram aplicadas no
   banco `church_management`: `docker/postgres/init.sql`, `001`, `003`, `004`,
   `005` e `006`. A migration `002` foi excluída porque contém dados demo.
   A verificação confirmou as tabelas de usuários, convites, finanças, missões
   e sociedades, além dos registros de auditoria das migrations.
9. A revisão da API `church-hml--0000002` está ativa, usa PostgreSQL com TLS e
   responde HTTP 200 em `/api/v1/health`. O frontend está na imagem
   `ghcr.io/rsperlongo/church-management-frontend:sha-3fd2b89`; o template Nginx
   usa `$proxy_host` para preservar o roteamento interno. O health pelo proxy e
   o POST de login pelo frontend responderam HTTP 200.
10. Confira o FQDN público atribuído ao frontend. `CORS_ORIGIN` em
    `api-tls.yaml` está configurado para o FQDN esperado com o sufixo atualmente
    presente no manifest da API; ajuste-o se o Azure atribuir outro sufixo.

## Atenção ao volume PostgreSQL

As variáveis `POSTGRES_DB`, `POSTGRES_USER` e `POSTGRES_PASSWORD` inicializam
somente um diretório de dados vazio. Se `pgdata` já tiver uma base, essas
variáveis não alteram a base nem suas credenciais. Antes de reutilizar um volume
existente, confirme o usuário e o banco atuais e faça backup. Não apague o share
para corrigir uma divergência sem preservar os dados.

## Verificação final

- PostgreSQL inicia com TLS e sem ingress externo.
- API conecta usando `DB_SSL=true` e valida a CA montada em
  `/run/secrets/postgres-ca.pem`.
- migrations de produção foram aplicadas.
- frontend abre por HTTPS e encaminha `/api/` corretamente para a API.
- `CORS_ORIGIN` corresponde ao FQDN do frontend.
- O primeiro administrador foi provisionado pelo procedimento de produção em
  `backend/README.md` e vinculado a um cargo elegível vigente. A senha não foi
  armazenada no repositório.
- O login do administrador foi confirmado através do proxy do frontend.

## Observabilidade HML

`infra/azure-observability.bicep` provisiona o workspace Log Analytics
`church-hml-law` com retenção de 30 dias, o Application Insights workspace-based
`church-hml-insights`, diagnostic settings para console logs, system logs e
métricas do Container Apps Environment, além de um action group e alertas para
respostas HTTP 5xx da API e ausência de réplicas na API ou no frontend.

A connection string do Application Insights está no Key Vault como
`appinsights-connection-string`. A identidade de sistema da API recebeu leitura
somente desse secret. A API usa `@microsoft/opentelemetry` e identifica o
serviço como `church-management-api-hml`; o SDK mantém limite de amostragem de
cinco traces por segundo em HML.

Os alertas são enviados para o endereço configurado no parâmetro `alertEmail`
da implantação Bicep. Para investigar no workspace, use as tabelas
`AppRequests`, `AppDependencies` e `AppExceptions` para APM, e
`ContainerAppConsoleLogs` / `ContainerAppSystemLogs` para logs de plataforma e
container.
