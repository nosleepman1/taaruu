$ErrorActionPreference = 'Stop'

$Repo = 'nosleepman1/taaruu'
$Ref = if ($env:TAARUU_REF) { $env:TAARUU_REF } else { 'main' }
$Target = if ($env:TAARUU_TARGET) { $env:TAARUU_TARGET } else { 'auto' }
$Profile = if ($env:TAARUU_PROFILE) { $env:TAARUU_PROFILE } else { 'frontend-all' }

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  throw 'Node.js >= 20 is required. Install Node.js first: https://nodejs.org/'
}

$NodeMajor = [int](node -p 'process.versions.node.split(".")[0]')
if ($NodeMajor -lt 20) {
  throw "Node.js >= 20 is required (found $(node -v))."
}

$ArchiveUrl = if ($Ref -like 'v*') {
  "https://github.com/$Repo/archive/refs/tags/$Ref.zip"
} else {
  "https://github.com/$Repo/archive/refs/heads/$Ref.zip"
}

$InstallDir = Join-Path $env:USERPROFILE '.taaruu'
$BinDir = Join-Path $env:LOCALAPPDATA 'taaruu\bin'
$TempDir = Join-Path ([System.IO.Path]::GetTempPath()) ("taaruu-install-" + [System.Guid]::NewGuid().ToString('N'))

try {
  New-Item -ItemType Directory -Force -Path $TempDir | Out-Null
  $ZipPath = Join-Path $TempDir 'taaruu.zip'

  Write-Host "Downloading Taaruu ($Ref)..."
  Invoke-WebRequest -Uri $ArchiveUrl -OutFile $ZipPath -UseBasicParsing
  Expand-Archive -Path $ZipPath -DestinationPath $TempDir -Force

  $Extracted = Get-ChildItem -Path $TempDir -Directory | Select-Object -First 1
  if (-not $Extracted) {
    throw 'Failed to extract Taaruu archive.'
  }

  if (Test-Path $InstallDir) {
    Remove-Item -Path $InstallDir -Recurse -Force
  }
  Move-Item -Path $Extracted.FullName -Destination $InstallDir

  New-Item -ItemType Directory -Force -Path $BinDir | Out-Null
  $CmdPath = Join-Path $BinDir 'taaruu.cmd'
  Set-Content -Path $CmdPath -Value "@echo off`r`nnode `"%USERPROFILE%\.taaruu\scripts\cli.mjs`" %*`r`n" -Encoding Ascii

  $UserPath = [Environment]::GetEnvironmentVariable('Path', 'User')
  $PathEntries = if ($UserPath) { $UserPath -split ';' | Where-Object { $_ } } else { @() }
  if ($PathEntries -notcontains $BinDir) {
    $NewUserPath = (@($PathEntries) + $BinDir) -join ';'
    [Environment]::SetEnvironmentVariable('Path', $NewUserPath, 'User')
    $env:Path = "$env:Path;$BinDir"
  }

  Write-Host "Installing Taaruu globally (target: $Target, profile: $Profile)..."
  & node (Join-Path $InstallDir 'scripts\cli.mjs') install-global --target $Target --profile $Profile

  Write-Host "`nTaaruu installed successfully."
  Write-Host "Run 'taaruu doctor .' or 'taaruu init' inside any React, Next.js, or Expo project."
} finally {
  if (Test-Path $TempDir) {
    Remove-Item -Path $TempDir -Recurse -Force -ErrorAction SilentlyContinue
  }
}
