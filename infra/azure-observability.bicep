@description('Resource name of the existing Container Apps Environment.')
param environmentName string = 'managedEnvironment-churchhomolog-a9fe'

@description('Name of the workspace receiving Container Apps logs and metrics.')
param workspaceName string = 'church-hml-law'

@description('Name of the workspace-based Application Insights component.')
param appInsightsName string = 'church-hml-insights'

@description('Name of the Azure Monitor action group.')
param actionGroupName string = 'church-hml-alerts'

@description('Email address receiving HML monitoring alerts.')
param alertEmail string

@description('Container Apps resources monitored by the alert rules.')
param apiAppName string = 'church-hml'
param webAppName string = 'church-web-hml'

@description('Azure region for observability resources.')
param location string = 'westus2'

@description('Log Analytics workspace retention in days.')
@minValue(30)
@maxValue(730)
param retentionInDays int = 30

resource workspace 'Microsoft.OperationalInsights/workspaces@2026-03-01' = {
  name: workspaceName
  location: location
  properties: {
    sku: {
      name: 'PerGB2018'
    }
    retentionInDays: retentionInDays
    publicNetworkAccessForIngestion: 'Enabled'
    publicNetworkAccessForQuery: 'Enabled'
  }
}

resource appInsights 'Microsoft.Insights/components@2020-02-02' = {
  name: appInsightsName
  location: location
  kind: 'web'
  properties: {
    Application_Type: 'web'
    IngestionMode: 'LogAnalytics'
    WorkspaceResourceId: workspace.id
    publicNetworkAccessForIngestion: 'Enabled'
    publicNetworkAccessForQuery: 'Enabled'
  }
}

resource environment 'Microsoft.App/managedEnvironments@2024-03-01' existing = {
  name: environmentName
}

resource apiApp 'Microsoft.App/containerApps@2024-03-01' existing = {
  name: apiAppName
}

resource webApp 'Microsoft.App/containerApps@2024-03-01' existing = {
  name: webAppName
}

resource environmentDiagnostics 'Microsoft.Insights/diagnosticSettings@2021-05-01-preview' = {
  name: 'church-hml-containerapps-to-log-analytics'
  scope: environment
  properties: {
    workspaceId: workspace.id
    logs: [
      {
        category: 'ContainerAppConsoleLogs'
        enabled: true
      }
      {
        category: 'ContainerAppSystemLogs'
        enabled: true
      }
    ]
    metrics: [
      {
        category: 'AllMetrics'
        enabled: true
      }
    ]
  }
}

resource actionGroup 'Microsoft.Insights/actionGroups@2023-01-01' = {
  name: actionGroupName
  location: 'global'
  properties: {
    groupShortName: 'churchhml'
    enabled: true
    emailReceivers: [
      {
        name: 'hml-operations'
        emailAddress: alertEmail
        useCommonAlertSchema: true
      }
    ]
  }
}

resource apiServerErrors 'Microsoft.Insights/metricAlerts@2018-03-01' = {
  name: 'church-hml-api-5xx'
  location: 'global'
  properties: {
    description: 'Notifies when the HML API receives HTTP 5xx responses.'
    severity: 2
    enabled: true
    scopes: [
      apiApp.id
    ]
    evaluationFrequency: 'PT5M'
    windowSize: 'PT5M'
    autoMitigate: true
    criteria: {
      'odata.type': 'Microsoft.Azure.Monitor.SingleResourceMultipleMetricCriteria'
      allOf: [
        {
          name: 'ApiServerErrors'
          metricName: 'Requests'
          metricNamespace: 'Microsoft.App/containerApps'
          operator: 'GreaterThan'
          timeAggregation: 'Total'
          threshold: 0
          criterionType: 'StaticThresholdCriterion'
          dimensions: [
            {
              name: 'statusCodeCategory'
              operator: 'Include'
              values: [
                '5xx'
              ]
            }
          ]
        }
      ]
    }
    actions: [
      {
        actionGroupId: actionGroup.id
      }
    ]
  }
}

resource apiNoReplicas 'Microsoft.Insights/metricAlerts@2018-03-01' = {
  name: 'church-hml-api-no-replicas'
  location: 'global'
  properties: {
    description: 'Notifies when the HML API has no running replicas.'
    severity: 1
    enabled: true
    scopes: [
      apiApp.id
    ]
    evaluationFrequency: 'PT5M'
    windowSize: 'PT5M'
    autoMitigate: true
    criteria: {
      'odata.type': 'Microsoft.Azure.Monitor.SingleResourceMultipleMetricCriteria'
      allOf: [
        {
          name: 'NoRunningReplicas'
          metricName: 'Replicas'
          metricNamespace: 'Microsoft.App/containerApps'
          operator: 'LessThan'
          timeAggregation: 'Average'
          threshold: 1
          criterionType: 'StaticThresholdCriterion'
        }
      ]
    }
    actions: [
      {
        actionGroupId: actionGroup.id
      }
    ]
  }
}

resource webNoReplicas 'Microsoft.Insights/metricAlerts@2018-03-01' = {
  name: 'church-hml-web-no-replicas'
  location: 'global'
  properties: {
    description: 'Notifies when the HML frontend has no running replicas.'
    severity: 1
    enabled: true
    scopes: [
      webApp.id
    ]
    evaluationFrequency: 'PT5M'
    windowSize: 'PT5M'
    autoMitigate: true
    criteria: {
      'odata.type': 'Microsoft.Azure.Monitor.SingleResourceMultipleMetricCriteria'
      allOf: [
        {
          name: 'NoRunningReplicas'
          metricName: 'Replicas'
          metricNamespace: 'Microsoft.App/containerApps'
          operator: 'LessThan'
          timeAggregation: 'Average'
          threshold: 1
          criterionType: 'StaticThresholdCriterion'
        }
      ]
    }
    actions: [
      {
        actionGroupId: actionGroup.id
      }
    ]
  }
}

output workspaceResourceId string = workspace.id
output appInsightsResourceId string = appInsights.id
output actionGroupResourceId string = actionGroup.id
