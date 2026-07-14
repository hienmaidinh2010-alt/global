Write-Host "=== Portfolio Server ===" -ForegroundColor Cyan
Write-Host "Starting at http://localhost:8080" -ForegroundColor Green
Write-Host "Press Ctrl+C to stop" -ForegroundColor Yellow
Write-Host ""

npx http-server -p 8080 -c-1
