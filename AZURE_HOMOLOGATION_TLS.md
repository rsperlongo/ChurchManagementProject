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
8. Aplique primeiro o manifest do PostgreSQL e confirme que ele iniciou. Aplique
   as migrations de produção antes de iniciar a API. O script
   `scripts/check-migrations.sh` documenta a sequência e exclui os dados demo da
   migration `002`; ele ainda precisa ser executado contra o banco Azure por um
   cliente PostgreSQL que tenha acesso à rede interna do Container Apps.
9. O frontend `church-web-hml` já está implantado e encaminha `/api/` para o app
   interno `church-hml`. A API continua dependendo do PostgreSQL novo e das
   migrations antes de uma revisão nova ser ativada.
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
- frontend abre por HTTPS e suas chamadas `/api/` chegam à API.
- login funciona e a origem do navegador corresponde a `CORS_ORIGIN`.
