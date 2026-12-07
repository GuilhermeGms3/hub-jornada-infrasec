# Requires PowerShell and Azure CLI. Reads only. No account changes or resource creation.
[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidateSet('rbac','storage','vm','network','monitor')][string]$Lab,
    [Parameter(Mandatory)][guid]$Subscription,
    [ValidateSet('guided','challenge')][string]$Mode = 'guided',
    [ValidatePattern('^[a-z0-9]{3,24}$')][string]$StorageAccount,
    [guid]$GroupObjectId,
    [guid]$MemberObjectId,
    [string]$OutputPath
)

$ErrorActionPreference = 'Stop'
if (-not (Get-Command az -ErrorAction SilentlyContinue)) { throw 'Instale o Azure CLI e autentique no tenant de estudo.' }
function Read-Az {
    $output = & az @args --only-show-errors --output json
    if ($LASTEXITCODE -ne 0) { throw 'A consulta falhou. Confira login, permissões de leitura e existência dos recursos da bancada.' }
    ConvertFrom-Json -InputObject ($output -join "`n")
}
function ResourceId([string]$Group, [string]$Resource) {
    "/subscriptions/$Subscription/resourceGroups/$Group/providers/$Resource"
}
function SameId([string]$Actual, [string]$Expected) {
    $Actual -and $Expected -and ($Actual.TrimEnd('/') -ieq $Expected.TrimEnd('/'))
}
function LastSegment([string]$Id) { ($Id.TrimEnd('/') -split '/')[-1] }
function Flag($Value) {
    if ($null -eq $Value) { return '' }
    if ($Value -eq $true) { return 'sim' }
    return 'não'
}

$active = Read-Az account show --query '{id:id}'
if ($active.id -ne "$Subscription") { throw 'A assinatura ativa no Azure CLI não é a assinatura de laboratório informada.' }
$guided = $Mode -eq 'guided'

switch ($Lab) {
    'rbac' {
        if (!$StorageAccount -or !$GroupObjectId -or !$MemberObjectId) { throw 'Informe StorageAccount, GroupObjectId e MemberObjectId da bancada.' }
        $container = if ($guided) { 'relatorios' } else { 'comprovantes' }
        $scope = ResourceId rg-dados "Microsoft.Storage/storageAccounts/$StorageAccount/blobServices/default/containers/$container"
        $group = Read-Az ad group show --group "$GroupObjectId" --query '{id:id,name:displayName,security:securityEnabled}'
        $person = Read-Az ad user show --id "$MemberObjectId" --query '{id:id,name:mailNickname}'
        $memberIds = @(Read-Az ad group member list --group "$GroupObjectId" --query '[].id')
        $assignments = @(Read-Az role assignment list --scope $scope --assignee-object-id "$GroupObjectId" --include-inherited --fill-principal-name false --query '[].{scope:scope,principal:principalId,role:roleDefinitionName}')
        $exact = @($assignments | Where-Object { $_.principal -eq $group.id -and (SameId $_.scope $scope) })
        $values = @{
            group = if ($group.security -eq $true) { $group.name } else { '' }
            member = if ($memberIds -contains $person.id) {
                $alias = if ($guided) { 'ana' } else { 'bia' }
                if ($person.name -ieq $alias) { $alias } else { '' }
            } else { '' }
            principal = if ($exact.Count -eq 1) { $group.name } else { '' }
            role = if ($assignments.Count -eq 1 -and $exact.Count -eq 1) { $exact[0].role } else { '' }
            scope = if ($exact.Count -eq 1) { "container/$container" } else { '' }
        }
    }
    'storage' {
        if (!$StorageAccount) { throw 'Informe StorageAccount da bancada.' }
        $account = Read-Az storage account show -g rg-dados -n $StorageAccount --query '{name:name,group:resourceGroup,kind:kind,sku:sku.name,anonymous:allowBlobPublicAccess}'
        $blob = Read-Az storage account blob-service-properties show -g rg-dados -n $StorageAccount --query '{version:isVersioningEnabled,retention:deleteRetentionPolicy}'
        $containerId = ResourceId rg-dados "Microsoft.Storage/storageAccounts/$StorageAccount/blobServices/default/containers/arquivos"
        $container = Read-Az resource show --ids $containerId --api-version 2023-05-01 --query '{id:id,public:properties.publicAccess}'
        $values = @{
            account = $account.name; rg = $account.group; kind = $account.kind
            redundancy = ($account.sku -split '_')[-1]
            container = if ((SameId $container.id $containerId) -and (!$container.public -or $container.public -eq 'None')) { 'arquivos' } else { '' }
            anonymous = Flag $account.anonymous; versioning = Flag $blob.version
            days = if ($blob.retention.enabled -eq $true) { $blob.retention.days } else { '' }
        }
    }
    'vm' {
        $vmName = if ($guided) { 'vm-app' } else { 'vm-batch' }
        $vm = Read-Az vm show -g rg-compute -n $vmName --query '{name:name,size:hardwareProfile.vmSize,zones:zones,image:storageProfile.imageReference,disks:storageProfile.dataDisks[].diskSizeGb,nics:networkProfile.networkInterfaces[].id,password:osProfile.linuxConfiguration.disablePasswordAuthentication,keys:osProfile.linuxConfiguration.ssh.publicKeys[].path}'
        $nic = if (@($vm.nics).Count -eq 1 -and $vm.nics[0]) {
            Read-Az network nic show --ids $vm.nics[0] --query '{subnets:ipConfigurations[].subnet.id,public:ipConfigurations[?publicIPAddress!=null].publicIPAddress.id}'
        }
        $subnet = ResourceId rg-compute 'Microsoft.Network/virtualNetworks/vnet-lab/subnets/apps'
        $values = @{
            vm = $vm.name; size = $vm.size; zone = $vm.zones -join ','
            image = if ($vm.image.publisher -ieq 'Canonical' -and $vm.image.offer -ieq 'ubuntu-24_04-lts') { 'Ubuntu 24.04 LTS' } else { '' }
            nic = if ($nic -and @($nic.subnets).Count -eq 1 -and (SameId $nic.subnets[0] $subnet)) { 'vnet-lab/apps' } else { '' }
            public = if ($nic -and $null -ne $nic.public) { Flag (@($nic.public).Count -gt 0) } else { '' }
            auth = if ($vm.password -eq $true -and $vm.keys) { 'chave SSH' } else { '' }
            disk = $vm.disks -join ','
        }
    }
    'network' {
        $vnet = Read-Az network vnet show -g rg-app -n vnet-app --query '{name:name,prefix:addressSpace.addressPrefixes}'
        $sub = Read-Az network vnet subnet show -g rg-app --vnet-name vnet-app -n apps --query '{name:name,prefix:addressPrefix,prefixes:addressPrefixes,nsg:networkSecurityGroup.id}'
        $nsg = Read-Az network nsg show -g rg-app -n nsg-app --query '{id:id,rules:securityRules}'
        $webRules = @($nsg.rules | Where-Object { $_.direction -eq 'Inbound' })
        function WebRule([int]$Priority) {
            $rule = @($webRules | Where-Object { $_.priority -eq $Priority })
            if ($rule.Count -ne 1) { return '' }
            $rule = $rule[0]
            if ($rule.sourcePortRange -ne '*' -or $rule.destinationAddressPrefix -ne '*' -or
                $rule.sourceAddressPrefixes -or $rule.destinationAddressPrefixes -or
                $rule.sourceApplicationSecurityGroups -or $rule.destinationApplicationSecurityGroups -or
                $rule.sourcePortRanges -or $rule.destinationPortRanges) { return '' }
            "$Priority $($rule.access) $($rule.protocol) $($rule.sourceAddressPrefix) $($rule.destinationPortRange)"
        }
        $values = @{
            vnet = $vnet.name; space = $vnet.prefix -join ','
            subname = $sub.name; subnet = if ($sub.prefix) { $sub.prefix } else { $sub.prefixes -join ',' }
            nsg = if (SameId $sub.nsg $nsg.id) { 'nsg-app' } else { '' }
            allow = if ($webRules.Count -eq 2) { WebRule 100 } else { '' }
            deny = if ($webRules.Count -eq 2) { WebRule 200 } else { '' }
        }
    }
    'monitor' {
        $vmName = if ($guided) { 'vm-api' } else { 'vm-batch' }
        $workspace = Read-Az monitor log-analytics workspace show -g rg-ops -n law-operacao --query '{id:id,name:name}'
        $nsgId = ResourceId rg-ops 'Microsoft.Network/networkSecurityGroups/nsg-app'
        $vmId = ResourceId rg-ops "Microsoft.Compute/virtualMachines/$vmName"
        $diagnostics = @(Read-Az monitor diagnostic-settings list --resource $nsgId --query '[].{dest:workspaceId,logs:logs}')
        $forwarding = @($diagnostics | Where-Object { (SameId $_.dest $workspace.id) -and @($_.logs | Where-Object { $_.category -eq 'NetworkSecurityGroupEvent' -and $_.enabled -eq $true }).Count -gt 0 })
        $alert = Read-Az monitor metrics alert show -g rg-ops -n alerta-cpu --query '{enabled:enabled,scopes:scopes,window:windowSize,criteria:criteria.allOf,actions:actions[].actionGroupId}'
        $action = Read-Az monitor action-group show -g rg-ops -n ag-plantao --query '{id:id,name:name,enabled:enabled,emails:emailReceivers[].emailAddress}'
        $condition = if (@($alert.criteria).Count -eq 1) { $alert.criteria[0] }
        $values = @{
            workspace = $workspace.name
            source = if ($forwarding.Count -gt 0) { 'nsg-app' } else { '' }
            category = if ($forwarding.Count -gt 0) { 'NetworkSecurityGroupEvent' } else { '' }
            destination = if ($forwarding.Count -gt 0) { $workspace.name } else { '' }
            recipient = if (@($action.emails).Count -eq 1 -and $action.emails[0] -ieq 'noc@example.com') { 'noc@example.com' } else { '' }
            alert = if ($alert.enabled -eq $true -and @($alert.scopes).Count -eq 1 -and (SameId $alert.scopes[0] $vmId) -and
                $condition.metricName -eq 'Percentage CPU' -and $condition.timeAggregation -eq 'Average' -and
                $condition.operator -eq 'GreaterThan' -and $alert.window -match '^PT(\d+)M$') {
                "$vmName CPU Média > $($condition.threshold) $($Matches[1])"
            } else { '' }
            action = if ($action.enabled -eq $true -and @($alert.actions).Count -eq 1 -and (SameId $alert.actions[0] $action.id)) { $action.name } else { '' }
        }
    }
}

if (!$OutputPath) { $OutputPath = Join-Path (Get-Location) "az104-$Lab-$Mode.json" }
$out = @{ version = 1; lab = "az104-build-$Lab"; mode = $Mode; values = @{} }
foreach ($key in $values.Keys) { $out.values[$key] = [string]$values[$key] }
$out | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $OutputPath -Encoding utf8
Write-Output "Evidência gerada em $OutputPath"
