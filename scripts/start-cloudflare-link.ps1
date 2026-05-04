param(
  [string]$ExpectedPublicUrl = "https://parenting-newest-partnership-grammar.trycloudflare.com/",
  [string]$FrontendOrigin = "http://127.0.0.1:5173",
  [string]$BackendOrigin = "http://127.0.0.1:5000",
  [switch]$SkipTunnel
)

$ErrorActionPreference = "Stop"

$repoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$backendDir = Join-Path $repoRoot "backend"
$frontendDir = Join-Path $repoRoot "frontend"
$logsDir = Join-Path $repoRoot "runtime\logs"

New-Item -ItemType Directory -Force -Path $logsDir | Out-Null

function Test-LocalPort {
  param([int]$Port)

  $client = [Net.Sockets.TcpClient]::new()

  try {
    $connect = $client.BeginConnect("127.0.0.1", $Port, $null, $null)
    $isOpen = $connect.AsyncWaitHandle.WaitOne(400)

    if ($isOpen) {
      $client.EndConnect($connect)
      return $true
    }

    return $false
  } catch {
    return $false
  } finally {
    $client.Close()
  }
}

function Ensure-NodeModules {
  param(
    [string]$Name,
    [string]$Directory
  )

  $modulesPath = Join-Path $Directory "node_modules"

  if (Test-Path -LiteralPath $modulesPath) {
    return
  }

  Write-Host "$Name packages are missing. Running npm install..."
  npm install --prefix $Directory --no-audit --no-fund
}

function Start-NpmProcess {
  param(
    [string]$Name,
    [string]$Directory,
    [int]$Port,
    [string]$Command,
    [string]$LogFile
  )

  if (Test-LocalPort -Port $Port) {
    Write-Host "$Name is already running on port $Port."
    return
  }

  $escapedDirectory = $Directory.Replace("'", "''")
  $escapedLogFile = $LogFile.Replace("'", "''")
  $startCommand = "Set-Location -LiteralPath '$escapedDirectory'; $Command *> '$escapedLogFile'"

  Start-Process `
    -FilePath "powershell" `
    -ArgumentList @("-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", $startCommand) `
    -WindowStyle Hidden | Out-Null

  Write-Host "Starting $Name on port $Port..."

  for ($attempt = 1; $attempt -le 40; $attempt += 1) {
    Start-Sleep -Milliseconds 500

    if (Test-LocalPort -Port $Port) {
      Write-Host "$Name is ready."
      return
    }
  }

  throw "$Name did not start on port $Port. Check log: $LogFile"
}

function Resolve-CloudflaredPath {
  $command = Get-Command cloudflared -ErrorAction SilentlyContinue

  if ($command) {
    return $command.Source
  }

  $paths = @(
    (Join-Path $env:ProgramFiles "cloudflared\cloudflared.exe"),
    (Join-Path ${env:ProgramFiles(x86)} "cloudflared\cloudflared.exe")
  )

  foreach ($path in $paths) {
    if ($path -and (Test-Path -LiteralPath $path)) {
      return $path
    }
  }

  throw "cloudflared.exe was not found. Install Cloudflare Tunnel or add cloudflared to PATH."
}

Ensure-NodeModules -Name "Backend" -Directory $backendDir
Ensure-NodeModules -Name "Frontend" -Directory $frontendDir

$backendLog = Join-Path $logsDir "backend.log"
$frontendLog = Join-Path $logsDir "frontend.log"

Start-NpmProcess `
  -Name "Backend API" `
  -Directory $backendDir `
  -Port 5000 `
  -Command "npm run dev" `
  -LogFile $backendLog

Start-NpmProcess `
  -Name "Frontend dashboard" `
  -Directory $frontendDir `
  -Port 5173 `
  -Command "npm run dev -- --host 127.0.0.1 --port 5173 --strictPort" `
  -LogFile $frontendLog

Write-Host ""
Write-Host "Local dashboard: $FrontendOrigin"
Write-Host "Target public link: $ExpectedPublicUrl"
Write-Host ""

if ($SkipTunnel) {
  Write-Host "Tunnel skipped."
  return
}

$cloudflaredPath = Resolve-CloudflaredPath
$existingTunnel = Get-CimInstance Win32_Process | Where-Object {
  $_.Name -eq "cloudflared.exe" -and $_.CommandLine -and $_.CommandLine.Contains("tunnel --url $FrontendOrigin")
}

if ($existingTunnel) {
  Write-Host "A Cloudflare tunnel to $FrontendOrigin is already running."
  Write-Host "If that process owns the requested Quick Tunnel, keep it alive so this link keeps working:"
  Write-Host $ExpectedPublicUrl
  Write-Host "If the link does not open, stop the old cloudflared process and run this command again."
  Write-Host ""
  Write-Host "Press Ctrl+C here when you are done."

  while ($true) {
    Start-Sleep -Seconds 3600
  }
}

Write-Host "Starting Cloudflare Quick Tunnel..."
Write-Host "Important: TryCloudflare URLs are random. If Cloudflare prints a different URL, use that new URL or configure a named Cloudflare Tunnel for a fixed domain."
Write-Host "Keep this window open while sharing the link."
Write-Host ""

& $cloudflaredPath tunnel --url $FrontendOrigin
