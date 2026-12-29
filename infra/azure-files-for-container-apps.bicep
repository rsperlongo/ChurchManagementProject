@description('Globally unique name for the new Azure Storage account. Use 3 to 24 lowercase letters or numbers.')
@minLength(3)
@maxLength(24)
param storageAccountName string

@description('Name of the existing Container Apps Environment that will mount the Azure Files share.')
param managedEnvironmentName string = 'managedEnvironment-churchhomolog-a9fe'

@description('Azure region for the storage account; defaults to the existing Container Apps Environment region.')
param location string = 'westus2'

@description('Azure Storage SKU for the new account.')
@allowed([
  'Standard_LRS'
  'Standard_ZRS'
  'Standard_GRS'
  'Standard_RAGRS'
])
param sku string = 'Standard_LRS'

@description('Provisioned Azure Files share quota in GiB.')
@minValue(1)
@maxValue(5120)
param shareQuotaGiB int = 100

var storageName = 'church-management-pgdata'

resource managedEnvironment 'Microsoft.App/managedEnvironments@2022-03-01' existing = {
  name: managedEnvironmentName
}

resource storageAccount 'Microsoft.Storage/storageAccounts@2023-01-01' = {
  name: storageAccountName
  location: location
  sku: {
    name: sku
  }
  kind: 'StorageV2'
  properties: {
    accessTier: 'Hot'
    supportsHttpsTrafficOnly: true
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
  }
}

resource fileServices 'Microsoft.Storage/storageAccounts/fileServices@2023-01-01' = {
  parent: storageAccount
  name: 'default'
}

resource share 'Microsoft.Storage/storageAccounts/fileServices/shares@2023-01-01' = {
  parent: fileServices
  name: storageName
  properties: {
    shareQuota: shareQuotaGiB
  }
}

resource environmentStorage 'Microsoft.App/managedEnvironments/storages@2022-03-01' = {
  parent: managedEnvironment
  name: storageName
  properties: {
    azureFile: {
      accessMode: 'ReadWrite'
      accountName: storageAccount.name
      accountKey: storageAccount.listKeys().keys[0].value
      shareName: share.name
    }
  }
}

output environmentStorageName string = environmentStorage.name
output fileShareId string = share.id
