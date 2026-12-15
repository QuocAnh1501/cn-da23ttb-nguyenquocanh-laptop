
$ErrorActionPreference = "Stop"

# Thu muc du an
$ProjectRoot = Split-Path $PSScriptRoot -Parent

# Thu muc backup tren Google Drive
$DriveFolder = "G:\My Drive\LaptopStore-Database-Backups"

Write-Host "=== BACKUP LAPTOP STORE TO GOOGLE DRIVE ===" -ForegroundColor Cyan

# Kiem tra Google Drive
if (-not (Test-Path "G:\My Drive")) {
    throw "Khong tim thay Google Drive. Hay kiem tra Google Drive for desktop."
}

New-Item -ItemType Directory -Force -Path $DriveFolder | Out-Null

# Chay script backup database hien tai
Write-Host "Dang backup database..." -ForegroundColor Yellow

& (Join-Path $PSScriptRoot "backup-db.ps1")

if ($LASTEXITCODE -ne 0) {
    throw "Backup database that bai."
}

# Lay file backup moi nhat
$Backup = Get-ChildItem (Join-Path $PSScriptRoot "archives") -Filter "*.sql.gz" |
    Sort-Object LastWriteTime -Descending |
    Select-Object -First 1

if (-not $Backup) {
    throw "Khong tim thay file .sql.gz"
}

# Copy len Google Drive
$Destination = Join-Path $DriveFolder $Backup.Name

Copy-Item -LiteralPath $Backup.FullName -Destination $Destination -Force

# Kiem tra kich thuoc file
$Uploaded = Get-Item -LiteralPath $Destination

if ($Uploaded.Length -ne $Backup.Length) {
    throw "Kich thuoc file tren Google Drive khong khop."
}

Write-Host ""
Write-Host "Da copy backup len Google Drive!" -ForegroundColor Green
Write-Host "File: $Destination"
Write-Host "Dung luong: $([math]::Round($Uploaded.Length / 1KB, 2)) KB"
Write-Host ""
Write-Host "Hay doi Google Drive dong bo hoan tat truoc khi don file tren may." -ForegroundColor Yellow
