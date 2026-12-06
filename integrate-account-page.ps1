
$ErrorActionPreference = 'Stop'

$path = 'E:\MEDIC-LAUNCH\src\App.tsx'
$backup = 'E:\MEDIC-LAUNCH\src\App.tsx.before-account-integration.bak'

if (-not (Test-Path $path)) {
    throw "App.tsx was not found."
}

Copy-Item $path $backup -Force
$content = Get-Content $path -Raw

function Replace-Once {
    param(
        [string]$Old,
        [string]$New,
        [string]$Description
    )

    $script:content = $script:content.Replace($Old, $New)

    if (-not $script:content.Contains($New)) {
        throw "Could not apply: $Description"
    }
}

Replace-Once "  X,`r`n" "  X,`r`n  UserRound,`r`n" "Account icon import"

Replace-Once "import { NigeriaMedicineSearchPage } from './features/nigeria-medicine-search';" "import { NigeriaMedicineSearchPage } from './features/nigeria-medicine-search';`r`nimport { AccountPage } from './components/account/AccountPage';" "AccountPage import"

Replace-Once "  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);" "  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);`r`n  const [accountOpen, setAccountOpen] = useState(false);" "Account screen state"

Replace-Once "      if (event.key !== 'Escape') return;`r`n      if (activeTab === 'home') return;" "      if (event.key !== 'Escape') return;`r`n      if (accountOpen) {`r`n        event.preventDefault();`r`n        event.stopPropagation();`r`n        setAccountOpen(false);`r`n        return;`r`n      }`r`n      if (activeTab === 'home') return;" "Android Back handling"

Replace-Once "  }, [activeTab, isAndroidLauncher]);" "  }, [activeTab, accountOpen, isAndroidLauncher]);" "Back handler dependencies"

$headerAnchor = @'
            <button
              type="button"
              onClick={() => setEmergencyModalOpen(true)}
'@

$headerReplacement = @'
            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              aria-label="Open account"
              title="Account"
              className="w-10 h-10 rounded-xl flex items-center justify-center text-[var(--ml-text-muted)] hover:bg-[var(--ml-surface-muted)] hover:text-[var(--ml-text)] transition-colors"
            >
              <UserRound className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setEmergencyModalOpen(true)}
'@

if (-not $content.Contains($headerAnchor)) {
    throw "Could not find the desktop header insertion point."
}
$content = $content.Replace($headerAnchor, $headerReplacement)

$routeAnchor = "        {activeTab === 'home' && ("
$routeReplacement = @'
        {accountOpen ? (
          <AccountPage onBack={() => setAccountOpen(false)} />
        ) : (
          <>
        {activeTab === 'home' && (
'@

if (-not $content.Contains($routeAnchor)) {
    throw "Could not find the main screen insertion point."
}
$content = $content.Replace($routeAnchor, $routeReplacement)

$mainEnd = @'
      </main>
'@
$mainEndReplacement = @'
          </>
        )}
      </main>
'@

if (-not $content.Contains($mainEnd)) {
    throw "Could not find the main content closing point."
}
$content = $content.Replace($mainEnd, $mainEndReplacement)

Set-Content -Path $path -Value $content -Encoding UTF8

Write-Host ""
Write-Host "Account screen integration applied." -ForegroundColor Green
Write-Host "Backup saved at: $backup"
Write-Host ""
Write-Host "Checking key integrations..."

Select-String -Path $path -Pattern "AccountPage|accountOpen|UserRound|setAccountOpen" |
    ForEach-Object { Write-Host $_.Line }

Write-Host ""
Write-Host "Next: run npm run build to check the integration."
