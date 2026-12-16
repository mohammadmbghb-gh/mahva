Write-Host "Starting Mahva Backend (8000), Admin (5173), and Storefront (3000)..." -ForegroundColor Green

$root = $PSScriptRoot
$backendDir = Join-Path $root "backend"
$adminDir = Join-Path $root "admin"
$frontendDir = Join-Path $root "frontend"

$pyExe = Join-Path $backendDir "venv\Scripts\python.exe"
if (-not (Test-Path $pyExe)) {
  $pyExe = Join-Path $backendDir ".venv\Scripts\python.exe"
}

Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$backendDir'; & '$pyExe' manage.py runserver 8000"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$adminDir'; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$frontendDir'; npm run dev"

Write-Host "Storefront: http://localhost:3000" -ForegroundColor Cyan
Write-Host "Admin Panel: http://localhost:5173" -ForegroundColor Cyan
Write-Host "API Docs: http://localhost:8000/api/docs/" -ForegroundColor Cyan
