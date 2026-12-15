Write-Host "Starting Mahva Backend (8000), Admin (5173), and Storefront (3000)..." -ForegroundColor Green

Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location 'c:\Users\ISP\Desktop\mahva\backend'; .\venv\Scripts\python.exe manage.py runserver 8000"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location 'c:\Users\ISP\Desktop\mahva\admin'; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location 'c:\Users\ISP\Desktop\mahva\frontend'; npm run dev"

Write-Host "Storefront: http://localhost:3000" -ForegroundColor Cyan
Write-Host "Admin Panel: http://localhost:5173" -ForegroundColor Cyan
Write-Host "API Docs: http://localhost:8000/api/docs/" -ForegroundColor Cyan
