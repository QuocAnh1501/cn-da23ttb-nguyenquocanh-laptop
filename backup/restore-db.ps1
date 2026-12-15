
# ==========================================
# RESTORE MARIADB - LAPTOP STORE
# ==========================================

$ErrorActionPreference = "Stop"

$Container = "laptop-store-db"
$Database  = "laptop_store"
$DbUser    = "laptop_app"

$BackupDir = Join-Path $PSScriptRoot "archives"
$BackupScript = Join-Path $PSScriptRoot "backup-db.ps1"

$TempSql = Join-Path $env:TEMP "laptop_store_restore_temp.sql"

# 1. KIEM TRA CONTAINER

Write-Host "`nKIEM TRA MARIADB..." -ForegroundColor Cyan

$Running = docker inspect -f "{{.State.Running}}" $Container

if ($LASTEXITCODE -ne 0 -or $Running -ne "true") {
    throw "Container MariaDB khong ton tai hoac chua chay!"
}

# 2. LIET KE CAC BAN BACKUP

$Backups = @(
    Get-ChildItem $BackupDir -Filter "*.sql.gz" -File |
    Sort-Object LastWriteTime -Descending
)

if ($Backups.Count -eq 0) {
    throw "Khong tim thay file backup!"
}

Write-Host "`nCAC BAN BACKUP HIEN CO:" -ForegroundColor Cyan

for ($i = 0; $i -lt $Backups.Count; $i++) {
    $SizeMB = [math]::Round($Backups[$i].Length / 1MB, 3)

    Write-Host "[$($i + 1)] $($Backups[$i].Name) - $SizeMB MB"
}

# 3. CHON BAN BACKUP

$Choice = Read-Host "`nNhap so thu tu ban backup muon restore"

if ($Choice -notmatch '^\d+$') {
    throw "Lua chon khong hop le!"
}

$Index = [int]$Choice - 1

if ($Index -lt 0 -or $Index -ge $Backups.Count) {
    throw "So thu tu khong ton tai!"
}

$SelectedBackup = $Backups[$Index]

Write-Host "`nBan da chon: $($SelectedBackup.Name)" -ForegroundColor Yellow

# 4. GIAI NEN VA KIEM TRA FILE

Write-Host "`nDANG KIEM TRA FILE BACKUP..." -ForegroundColor Cyan

try {
    $InputStream = [IO.File]::OpenRead($SelectedBackup.FullName)

    try {
        $Gzip = [IO.Compression.GZipStream]::new(
            $InputStream,
            [IO.Compression.CompressionMode]::Decompress
        )

        try {
            $OutputStream = [IO.File]::Create($TempSql)

            try {
                $Gzip.CopyTo($OutputStream)
            }
            finally {
                $OutputStream.Dispose()
            }
        }
        finally {
            $Gzip.Dispose()
        }
    }
    finally {
        $InputStream.Dispose()
    }

    $Completed = Select-String `
        -Path $TempSql `
        -Pattern "^-- Dump completed on " `
        -Quiet

    if (-not $Completed) {
        throw "File SQL chua hoan thanh!"
    }

    if ((Get-Item $TempSql).Length -eq 0) {
        throw "File SQL rong!"
    }

    Write-Host "File backup hop le!" -ForegroundColor Green
}
catch {
    Remove-Item $TempSql -Force -ErrorAction SilentlyContinue
    throw "Backup khong hop le: $_"
}

# 5. XAC NHAN RESTORE

Write-Host "`n===================================" -ForegroundColor Red
Write-Host "CANH BAO: KHOI PHUC DATABASE" -ForegroundColor Red
Write-Host "===================================" -ForegroundColor Red

Write-Host "Database: $Database"
Write-Host "File: $($SelectedBackup.Name)"
Write-Host "`nDu lieu hien tai co the bi thay the!" -ForegroundColor Yellow

$Confirm = Read-Host "Nhap RESTORE de tiep tuc"

if ($Confirm -cne "RESTORE") {
    Remove-Item $TempSql -Force
    Write-Host "Da huy restore!" -ForegroundColor Yellow
    exit 0
}

# 6. BACKUP DU PHONG TRUOC KHI RESTORE

Write-Host "`nDANG BACKUP DU LIEU HIEN TAI..." -ForegroundColor Cyan

if (-not (Test-Path $BackupScript)) {
    Remove-Item $TempSql -Force
    throw "Khong tim thay backup-db.ps1!"
}

& $BackupScript

if ($LASTEXITCODE -ne 0) {
    Remove-Item $TempSql -Force
    throw "Backup du phong that bai! Huy restore."
}

# 7. NHAP MAT KHAU

$SecurePassword = Read-Host "Nhap mat khau MariaDB laptop_app" -AsSecureString
$Ptr = [IntPtr]::Zero

try {
    $Ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($SecurePassword)
    $Password = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($Ptr)

    # 8. KHOI PHUC DATABASE

    Write-Host "`nDANG KHOI PHUC DATABASE..." -ForegroundColor Cyan

    function Quote-WindowsArgument([string]$Value) {
        $Escaped = $Value -replace '(\\*)"', '$1$1\"'
        $Escaped = $Escaped -replace '(\\+)$', '$1$1'
        return '"' + $Escaped + '"'
    }

    $Arguments = @(
        "exec"
        "-i"
        "-e"
        "MYSQL_PWD=$Password"
        $Container
        "mariadb"
        "--host=127.0.0.1"
        "--port=3306"
        "--user=$DbUser"
        "--default-character-set=utf8mb4"
        $Database
    )

    $ArgumentString = (
        $Arguments | ForEach-Object {
            Quote-WindowsArgument ([string]$_)
        }
    ) -join " "

    $ProcessInfo = New-Object System.Diagnostics.ProcessStartInfo
    $ProcessInfo.FileName = "docker"
    $ProcessInfo.Arguments = $ArgumentString
    $ProcessInfo.UseShellExecute = $false
    $ProcessInfo.RedirectStandardInput = $true
    $ProcessInfo.RedirectStandardOutput = $true
    $ProcessInfo.RedirectStandardError = $true
    $ProcessInfo.CreateNoWindow = $true

    $Process = New-Object System.Diagnostics.Process
    $Process.StartInfo = $ProcessInfo

    try {
        if (-not $Process.Start()) {
            throw "Khong the khoi dong lenh restore!"
        }

        $StdOutTask = $Process.StandardOutput.ReadToEndAsync()
        $StdErrTask = $Process.StandardError.ReadToEndAsync()

        $SqlStream = [IO.File]::OpenRead($TempSql)

        try {
            $SqlStream.CopyTo($Process.StandardInput.BaseStream)
        }
        finally {
            $SqlStream.Dispose()
            $Process.StandardInput.Close()
        }

        $Process.WaitForExit()

        $StdOut = $StdOutTask.Result
        $StdErr = $StdErrTask.Result

        if ($StdOut) {
            Write-Host $StdOut
        }

        if ($StdErr) {
            Write-Host $StdErr -ForegroundColor Yellow
        }

        if ($Process.ExitCode -ne 0) {
            throw "Restore that bai! Exit code: $($Process.ExitCode)"
        }

        Write-Host "`nRESTORE HOAN TAT!" -ForegroundColor Green
        Write-Host "Database: $Database"
        Write-Host "Backup: $($SelectedBackup.Name)"
    }
    finally {
        $Process.Dispose()
    }
}
finally {
    if ($Ptr -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($Ptr)
    }

    $Password = $null
    $SecurePassword.Dispose()

    Remove-Item $TempSql -Force -ErrorAction SilentlyContinue
}