
# ==========================================
# BACKUP MARIADB - LAPTOP STORE
# ==========================================

$ErrorActionPreference = "Stop"

$Container = "laptop-store-db"
$Database  = "laptop_store"
$DbUser    = "laptop_app"

$BackupDir = Join-Path $PSScriptRoot "archives"
$Date      = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"

$SqlFile = Join-Path $BackupDir "$Database`_$Date.sql"
$GzFile  = "$SqlFile.gz"

# Giữ lại 30 bản backup
$KeepBackups = 30

New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null

# Nhập mật khẩu an toàn
$SecurePassword = Read-Host "Nhap mat khau MariaDB laptop_app" -AsSecureString
$Ptr = [IntPtr]::Zero

try {
    $Ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($SecurePassword)
    $Password = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($Ptr)

    # Kiểm tra container
    docker inspect -f "{{.State.Running}}" $Container | Out-Null

    if ($LASTEXITCODE -ne 0) {
        throw "Khong tim thay container!"
    }

    # Backup database
    Write-Host "Dang backup database..." -ForegroundColor Cyan

    docker exec -e "MYSQL_PWD=$Password" $Container `
    mariadb-dump `
        --host=127.0.0.1 `
        --port=3306 `
        --user=$DbUser `
        --single-transaction `
        --routines `
        --triggers `
        --events `
        $Database > $SqlFile

    if ($LASTEXITCODE -ne 0) {
        throw "MariaDB dump that bai!"
    }

    # Kiểm tra nội dung dump
    $Completed = Select-String `
    -Path $SqlFile `
    -Pattern "^-- Dump completed on " `
    -Quiet

    if (-not $Completed) {
        throw "File SQL chua hoan thanh!"
    }

    if ((Get-Item $SqlFile).Length -eq 0) {
        throw "File SQL rong!"
    }

    # Nén SQL thành GZIP
    Write-Host "Dang nen file backup..." -ForegroundColor Cyan

    $InputStream = [System.IO.File]::OpenRead($SqlFile)
    $OutputStream = [System.IO.File]::Create($GzFile)

    try {
        $Gzip = New-Object System.IO.Compression.GZipStream(
            $OutputStream,
            [System.IO.Compression.CompressionMode]::Compress
        )

        try {
            $InputStream.CopyTo($Gzip)
        }
        finally {
            $Gzip.Dispose()
        }
    }
    finally {
        $InputStream.Dispose()
        $OutputStream.Dispose()
    }

    if ((Get-Item $GzFile).Length -eq 0) {
        throw "Nen file that bai!"
    }

    # Chỉ xóa SQL tạm sau khi nén thành công
    Remove-Item $SqlFile -Force

    # Xóa backup cũ, chỉ giữ 30 bản
    $Backups = @(
        Get-ChildItem $BackupDir -Filter "*.sql.gz" |
        Sort-Object LastWriteTime -Descending
    )

    if ($Backups.Count -gt $KeepBackups) {
        $Backups |
            Select-Object -Skip $KeepBackups |
            Remove-Item -Force
    }

    Write-Host ""
    Write-Host "BACKUP THANH CONG!" -ForegroundColor Green
    Write-Host "File: $GzFile"
    Write-Host "Dung luong: $((Get-Item $GzFile).Length) bytes"
}
catch {
    Write-Host "BACKUP THAT BAI: $_" -ForegroundColor Red

    if (Test-Path $SqlFile) {
        Remove-Item $SqlFile -Force
    }

    if (Test-Path $GzFile) {
        Remove-Item $GzFile -Force
    }

    exit 1
}
finally {
    if ($Ptr -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($Ptr)
    }

    $Password = $null
    $SecurePassword.Dispose()
}