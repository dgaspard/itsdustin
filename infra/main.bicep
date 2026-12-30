// Single-region, lowest-cost hosting for the site. Apply with infra/setup.sh.
param location string = resourceGroup().location
param appName string = 'itsdustin'
@description('GitHub OIDC subject prefix of the repository allowed to deploy. setup.sh reads it from GitHub.')
param oidcSubjectPrefix string = 'repo:dgaspard@1406029/itsdustin@1494333956'
@description('Address that receives budget alerts.')
param alertEmail string
param monthlyBudget int = 5
param budgetStart string = utcNow('yyyy-MM-01')

resource site 'Microsoft.Web/staticSites@2023-12-01' = {
  name: appName
  location: location
  sku: { name: 'Free', tier: 'Free' }
  properties: {
    stagingEnvironmentPolicy: 'Enabled'
    allowConfigFileUpdates: true
  }
}

resource storage 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: 'st${uniqueString(resourceGroup().id)}'
  location: location
  kind: 'StorageV2'
  sku: { name: 'Standard_LRS' }
  properties: {
    accessTier: 'Hot'
    supportsHttpsTrafficOnly: true
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
    allowCrossTenantReplication: false
    // Managed functions cannot use managed identity, so table-scoped SAS tokens are required.
    allowSharedKeyAccess: true
  }
}

resource tables 'Microsoft.Storage/storageAccounts/tableServices@2023-05-01' = {
  parent: storage
  name: 'default'
}

resource commentTables 'Microsoft.Storage/storageAccounts/tableServices/tables@2023-05-01' = [for env in ['production', 'staging']: {
  parent: tables
  name: 'comments${env}'
}]

resource deployer 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' = {
  name: '${appName}-github-deploy'
  location: location
}

resource federation 'Microsoft.ManagedIdentity/userAssignedIdentities/federatedIdentityCredentials@2023-01-31' = {
  parent: deployer
  name: 'github-production'
  properties: {
    issuer: 'https://token.actions.githubusercontent.com'
    subject: '${oidcSubjectPrefix}:environment:production'
    audiences: ['api://AzureADTokenExchange']
  }
}

resource deployRole 'Microsoft.Authorization/roleDefinitions@2022-04-01' = {
  name: guid(resourceGroup().id, 'static-site-deployer')
  properties: {
    roleName: '${appName} static site deployer (${resourceGroup().name})'
    description: 'Read the static site and fetch its deployment token.'
    type: 'CustomRole'
    assignableScopes: [resourceGroup().id]
    permissions: [
      {
        actions: [
          'Microsoft.Web/staticSites/read'
          'Microsoft.Web/staticSites/listSecrets/action'
        ]
      }
    ]
  }
}

resource deployAccess 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(site.id, deployer.id, deployRole.id)
  scope: site
  properties: {
    roleDefinitionId: deployRole.id
    principalId: deployer.properties.principalId
    principalType: 'ServicePrincipal'
  }
}

resource budget 'Microsoft.Consumption/budgets@2023-11-01' = {
  name: '${appName}-monthly'
  properties: {
    category: 'Cost'
    amount: monthlyBudget
    timeGrain: 'Monthly'
    timePeriod: { startDate: budgetStart }
    notifications: {
      actual: {
        enabled: true
        operator: 'GreaterThan'
        threshold: 100
        contactEmails: [alertEmail]
      }
    }
  }
}

output siteName string = site.name
output siteHost string = site.properties.defaultHostname
output storageName string = storage.name
output deployerClientId string = deployer.properties.clientId
