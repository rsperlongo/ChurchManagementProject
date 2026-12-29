@description('Resource ID of the existing Container Apps Environment.')
param managedEnvironmentId string = '/subscriptions/a74999e6-c47e-47dd-bb2c-9dd386035b7d/resourceGroups/church-homolog/providers/Microsoft.App/managedEnvironments/managedEnvironment-churchhomolog-a9fe'

@description('Name of the existing PostgreSQL Key Vault reader identity.')
param identityName string = 'church-hml-kv-reader'

@description('Name of the Key Vault containing the PostgreSQL secrets.')
param keyVaultName string = 'church-key-vault'

@description('Container Apps region.')
param location string = 'westus2'

@description('Registered Azure Files storage name in the Container Apps Environment.')
param environmentStorageName string = 'church-management-pgdata'

resource postgresIdentity 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' existing = {
  name: identityName
}

resource postgresApp 'Microsoft.App/containerApps@2024-03-01' = {
  name: 'church-management-db-hml'
  location: location
  identity: {
    type: 'UserAssigned'
    userAssignedIdentities: {
      '${postgresIdentity.id}': {}
    }
  }
  properties: {
    managedEnvironmentId: managedEnvironmentId
    configuration: {
      activeRevisionsMode: 'Single'
      secrets: [
        {
          name: 'postgres-password'
          keyVaultUrl: 'https://${keyVaultName}.vault.azure.net/secrets/postgres-password'
          identity: postgresIdentity.id
        }
        {
          name: 'pg-server-crt'
          keyVaultUrl: 'https://${keyVaultName}.vault.azure.net/secrets/pg-server-crt'
          identity: postgresIdentity.id
        }
        {
          name: 'pg-server-key'
          keyVaultUrl: 'https://${keyVaultName}.vault.azure.net/secrets/pg-server-key'
          identity: postgresIdentity.id
        }
      ]
      ingress: {
        external: false
        targetPort: 5432
        exposedPort: 5432
        transport: 'Tcp'
      }
    }
    template: {
      containers: [
        {
          name: 'church-postgres'
          image: 'postgres:16-alpine'
          command: [
            'sh'
          ]
          args: [
            '-c'
            'cp /run/secrets/pg-server-crt /var/lib/postgresql/server.crt && cp /run/secrets/pg-server-key /var/lib/postgresql/server.key && chown postgres:postgres /var/lib/postgresql/server.crt /var/lib/postgresql/server.key && chmod 600 /var/lib/postgresql/server.key && exec /usr/local/bin/docker-entrypoint.sh postgres -c ssl=on -c ssl_cert_file=/var/lib/postgresql/server.crt -c ssl_key_file=/var/lib/postgresql/server.key'
          ]
          env: [
            {
              name: 'POSTGRES_DB'
              value: 'church_management'
            }
            {
              name: 'POSTGRES_USER'
              value: 'church_admin'
            }
            {
              name: 'POSTGRES_PASSWORD'
              secretRef: 'postgres-password'
            }
            {
              name: 'PGDATA'
              value: '/var/lib/postgresql/data/pgdata'
            }
          ]
          resources: {
            cpu: json('1.0')
            memory: '2Gi'
          }
          volumeMounts: [
            {
              volumeName: 'pgdata'
              mountPath: '/var/lib/postgresql/data'
            }
            {
              volumeName: 'secrets'
              mountPath: '/run/secrets'
            }
          ]
        }
      ]
      volumes: [
        {
          name: 'pgdata'
          storageType: 'AzureFile'
          storageName: environmentStorageName
          mountOptions: 'uid=70,gid=70,dir_mode=0700,file_mode=0600'
        }
        {
          name: 'secrets'
          storageType: 'Secret'
          secrets: [
            {
              secretRef: 'pg-server-crt'
              path: 'pg-server-crt'
            }
            {
              secretRef: 'pg-server-key'
              path: 'pg-server-key'
            }
          ]
        }
      ]
      scale: {
        minReplicas: 1
        maxReplicas: 1
      }
    }
  }
}

output appName string = postgresApp.name
