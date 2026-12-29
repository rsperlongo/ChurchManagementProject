@description('Resource ID of the existing Container Apps Environment.')
param managedEnvironmentId string = '/subscriptions/a74999e6-c47e-47dd-bb2c-9dd386035b7d/resourceGroups/church-homolog/providers/Microsoft.App/managedEnvironments/managedEnvironment-churchhomolog-a9fe'

@description('Name of the existing user-assigned identity allowed to read ghcr-pull-token.')
param identityName string = 'church-web-kv-reader'

@description('Name of the existing Key Vault that stores the GHCR token.')
param keyVaultName string = 'church-key-vault'

@description('Container Apps region.')
param location string = 'westus2'

resource webIdentity 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' existing = {
  name: identityName
}

resource webApp 'Microsoft.App/containerApps@2024-03-01' = {
  name: 'church-web-hml'
  location: location
  identity: {
    type: 'UserAssigned'
    userAssignedIdentities: {
      '${webIdentity.id}': {}
    }
  }
  properties: {
    managedEnvironmentId: managedEnvironmentId
    configuration: {
      activeRevisionsMode: 'Single'
      secrets: [
        {
          name: 'ghcr-pull-token'
          #disable-next-line no-hardcoded-env-urls
          keyVaultUrl: 'https://${keyVaultName}.vault.azure.net/secrets/ghcr-pull-token'
          identity: webIdentity.id
        }
      ]
      registries: [
        {
          server: 'ghcr.io'
          username: 'rsperlongo'
          passwordSecretRef: 'ghcr-pull-token'
        }
      ]
      ingress: {
        external: true
        targetPort: 8080
        transport: 'Auto'
      }
    }
    template: {
      containers: [
        {
          name: 'church-web-hml'
          image: 'ghcr.io/rsperlongo/church-management-frontend:latest'
          env: [
            {
              name: 'API_UPSTREAM'
              value: 'http://church-hml'
            }
          ]
          resources: {
            cpu: json('0.25')
            memory: '0.5Gi'
          }
        }
      ]
      scale: {
        minReplicas: 1
        maxReplicas: 1
      }
    }
  }
}

output appName string = webApp.name
