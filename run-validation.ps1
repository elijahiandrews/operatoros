Write-Host "Killing existing node processes..."
taskkill /F /IM node.exe /T 2>$null

Write-Host "Clearing and Seeding DB..."
npx tsx packages/database/src/clear-db.ts
npx tsx packages/database/src/seed-invoices.ts

Write-Host "Starting API and Worker in background..."
Start-Process "pnpm.cmd" -ArgumentList "--filter", "@operatoros/api", "dev" -NoNewWindow
Start-Process "pnpm.cmd" -ArgumentList "--filter", "@operatoros/worker", "dev" -NoNewWindow

Write-Host "Executing Validation Script..."
npx tsx packages/database/src/runtime-validation.ts
