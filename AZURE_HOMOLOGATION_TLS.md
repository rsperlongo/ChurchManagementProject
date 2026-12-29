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
9. A revisão da API `church-hml--0000002` está ativa, usando a imagem GHCR e a
   configuração TLS deste manifest; o endpoint público `/api/v1/health`
   respondeu HTTP 200. O frontend serve `/login`, mas sua imagem atual retorna
   `Azure Container App - Unavailable` ao encaminhar `/api/`: o template Nginx
   enviava o Host do frontend ao upstream. O template foi corrigido para usar
   `$proxy_host` no commit `fa5bada`, enviado a `main`. A publicação automática
   não ocorreu porque GitHub Actions bloqueou a execução por pendência de
   cobrança da conta; o builder remoto do ACR também foi bloqueado por política
   da assinatura (`TasksOperationsNotAllowed`). É necessário liberar uma dessas
   rotas e então atualizar a Container App com a imagem corrigida.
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
- frontend abre por HTTPS, mas o proxy ainda falha até que a imagem corrigida
  seja publicada e atualizada na Container App.
- `CORS_ORIGIN` corresponde ao FQDN do frontend.
- O primeiro administrador foi provisionado pelo procedimento de produção em
  `backend/README.md` e vinculado a um cargo elegível vigente. A senha não foi
  armazenada no repositório.
