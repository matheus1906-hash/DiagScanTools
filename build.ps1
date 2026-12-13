# Gera dist\DiagScanTools.exe (arquivo único, não precisa instalar .NET), igual ao build oficial:
# testa, empacota a interface (um só JS e CSS minificados) e publica.
$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    npm ci --no-audit --no-fund
    npm test
    npm run build:ui
    dotnet publish "src\DiagScanTools\DiagScanTools.csproj" -c Release -o dist "-p:UiDir=$PSScriptRoot\build\wwwroot"
    Remove-Item "dist\*.xml" -ErrorAction SilentlyContinue
    $h = (Get-FileHash "dist\DiagScanTools.exe" -Algorithm SHA256).Hash
    "$h  DiagScanTools.exe" | Out-File "dist\SHA256.txt" -Encoding ascii
    Write-Host "Pronto: dist\DiagScanTools.exe  (SHA256 $h)"
}
finally { Pop-Location }
