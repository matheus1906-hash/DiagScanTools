# Gera dist\DiagScanTools.exe (arquivo único, não precisa instalar .NET)
$ErrorActionPreference = 'Stop'
dotnet publish "$PSScriptRoot\src\DiagScanTools\DiagScanTools.csproj" -c Release -o "$PSScriptRoot\dist"
Remove-Item "$PSScriptRoot\dist\*.xml" -ErrorAction SilentlyContinue
$h = (Get-FileHash "$PSScriptRoot\dist\DiagScanTools.exe" -Algorithm SHA256).Hash
"$h  DiagScanTools.exe" | Out-File "$PSScriptRoot\dist\SHA256.txt" -Encoding ascii
Write-Host "Pronto: dist\DiagScanTools.exe  (SHA256 $h)"
