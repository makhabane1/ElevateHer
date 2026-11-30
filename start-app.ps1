Start-Process -FilePath "npm.cmd" -ArgumentList "run","dev" -WorkingDirectory "C:\ELEVATE" -WindowStyle Hidden
Start-Sleep -Seconds 8
Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | Select-Object -First 1 LocalAddress,LocalPort,State
