#Requires -Version 5.1
<#
.SYNOPSIS
    Собирает Skillport-Launcher.exe встроенным компилятором .NET Framework (csc.exe).
.DESCRIPTION
    Лаунчер не требует установленного .NET SDK: на Windows 10/11 уже есть .NET Framework 4.8
    и компилятор C# 5. На выходе — один самодостаточный exe (~200 КБ) со встроенными шрифтами
    и иконкой приложения.

    -Version <x.y.z> штампует версию файла (используется самообновлением лаунчера и релизом).
    Подпись кода включается параметрами -PfxPath/-PfxPassword или -CertificateThumbprint
    (либо переменными окружения SKILLPORT_SIGN_PFX, SKILLPORT_SIGN_PFX_PASSWORD,
    SKILLPORT_SIGN_THUMBPRINT). Без сертификата сборка проходит без подписи.
#>
param(
    [string]$Configuration = 'Release',
    [string]$OutputDir,
    [string]$Version,
    [string]$PfxPath,
    [string]$PfxPassword,
    [string]$CertificateThumbprint,
    [string]$TimestampUrl = 'http://timestamp.digicert.com',
    [switch]$SkipSign
)

$ErrorActionPreference = 'Stop'

$launcherDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$root = Split-Path -Parent $launcherDir
$srcDir = Join-Path $launcherDir 'src'
$fontsDir = Join-Path $launcherDir 'assets\fonts'
$iconPath = Join-Path $root 'build\icon.ico'
$manifestPath = Join-Path $launcherDir 'app.manifest'

if (-not $OutputDir) { $OutputDir = Join-Path $launcherDir 'bin' }
if (-not $PfxPath) { $PfxPath = $env:SKILLPORT_SIGN_PFX }
if (-not $PfxPassword) { $PfxPassword = $env:SKILLPORT_SIGN_PFX_PASSWORD }
if (-not $CertificateThumbprint) { $CertificateThumbprint = $env:SKILLPORT_SIGN_THUMBPRINT }

$cscCandidates = @(
    (Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'),
    (Join-Path $env:WINDIR 'Microsoft.NET\Framework\v4.0.30319\csc.exe')
)
$csc = $cscCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $csc) { throw 'Не найден csc.exe из состава .NET Framework 4.x.' }

foreach ($required in @($iconPath, $manifestPath)) {
    if (-not (Test-Path $required)) { throw "Не найден обязательный файл: $required" }
}

$fonts = @(
    'Manrope-Regular.ttf',
    'Manrope-Medium.ttf',
    'Manrope-SemiBold.ttf',
    'Manrope-Bold.ttf',
    'Manrope-ExtraBold.ttf'
)
foreach ($font in $fonts) {
    $fontPath = Join-Path $fontsDir $font
    if (-not (Test-Path $fontPath)) { throw "Не найден шрифт: $fontPath" }
}

function Find-SignTool {
    $command = Get-Command 'signtool.exe' -ErrorAction SilentlyContinue
    if ($command) { return $command.Source }
    $roots = @(
        (Join-Path ${env:ProgramFiles(x86)} 'Windows Kits\10\bin'),
        (Join-Path $env:ProgramFiles 'Windows Kits\10\bin')
    )
    foreach ($kitRoot in $roots) {
        if (-not $kitRoot -or -not (Test-Path $kitRoot)) { continue }
        $found = Get-ChildItem -Path $kitRoot -Filter 'signtool.exe' -Recurse -ErrorAction SilentlyContinue |
            Where-Object { $_.FullName -match '\\x64\\signtool\.exe$' } |
            Sort-Object FullName -Descending |
            Select-Object -First 1
        if ($found) { return $found.FullName }
    }
    return $null
}

function ConvertTo-FourPartVersion([string]$raw) {
    $clean = $raw.Trim().TrimStart('v', 'V')
    if ($clean -notmatch '^\d+(\.\d+){0,3}$') {
        throw "Некорректная версия лаунчера: '$raw'. Ожидается вид 1.2.3 или 1.2.3.4."
    }
    $parts = $clean.Split('.')
    while ($parts.Length -lt 4) { $parts += '0' }
    return ($parts[0..3] -join '.')
}

New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
$outPath = Join-Path $OutputDir 'Skillport-Launcher.exe'
$stampFile = $null

try {
    $sources = New-Object System.Collections.Generic.List[string]
    if ($Version) {
        $v4 = ConvertTo-FourPartVersion $Version
        # Только ASCII: csc без BOM читает файл в системной кодировке
        $stampFile = Join-Path ([System.IO.Path]::GetTempPath()) ("SkillportLauncherVersion_{0}.cs" -f $PID)
        $stampContent = @"
using System.Reflection;
using System.Runtime.InteropServices;

[assembly: AssemblyTitle("Skillport Launcher")]
[assembly: AssemblyDescription("Skillport launcher: downloads, installs and launches the app from GitHub Releases")]
[assembly: AssemblyProduct("Skillport")]
[assembly: AssemblyCompany("Skillport")]
[assembly: AssemblyCopyright("Copyright (c) 2026 Skillport")]
[assembly: AssemblyVersion("$v4")]
[assembly: AssemblyFileVersion("$v4")]
[assembly: ComVisible(false)]
"@
        [System.IO.File]::WriteAllText($stampFile, $stampContent, (New-Object System.Text.UTF8Encoding($false)))
        $sources.Add($stampFile)
        Write-Host "Версия лаунчера: $v4"
    }

    Get-ChildItem -Path $srcDir -Filter '*.cs' | Sort-Object Name | ForEach-Object {
        if ($Version -and $_.Name -eq 'AssemblyInfo.cs') { return }
        $sources.Add($_.FullName)
    }

    $arguments = New-Object System.Collections.Generic.List[string]
    $arguments.Add('/nologo')
    $arguments.Add('/target:winexe')
    $arguments.Add('/platform:anycpu')
    $arguments.Add('/langversion:5')
    if ($Configuration -eq 'Release') {
        $arguments.Add('/optimize+')
        $arguments.Add('/debug-')
    } else {
        $arguments.Add('/debug+')
    }
    $arguments.Add("/out:$outPath")
    $arguments.Add("/win32icon:$iconPath")
    $arguments.Add("/win32manifest:$manifestPath")

    foreach ($reference in @(
        'System.dll',
        'System.Core.dll',
        'System.Drawing.dll',
        'System.Windows.Forms.dll',
        'System.Web.Extensions.dll',
        'System.IO.Compression.dll',
        'System.IO.Compression.FileSystem.dll',
        'Microsoft.CSharp.dll'
    )) {
        $arguments.Add("/reference:$reference")
    }

    foreach ($font in $fonts) {
        $arguments.Add("/resource:$(Join-Path $fontsDir $font),$font")
    }

    foreach ($source in $sources) { $arguments.Add($source) }

    Write-Host "Сборка Skillport Launcher ($Configuration)…"
    & $csc $arguments.ToArray()
    if ($LASTEXITCODE -ne 0) { throw "Компиляция завершилась с кодом $LASTEXITCODE." }

    if (-not $SkipSign -and ($PfxPath -or $CertificateThumbprint)) {
        $signTool = Find-SignTool
        if (-not $signTool) {
            throw 'Не найден signtool.exe (Windows SDK). Установите Windows SDK или запустите сборку с -SkipSign.'
        }
        $signArgs = @('sign', '/fd', 'sha256', '/td', 'sha256', '/tr', $TimestampUrl)
        if ($PfxPath) {
            if (-not (Test-Path $PfxPath)) { throw "Не найден PFX-сертификат: $PfxPath" }
            $signArgs += @('/f', $PfxPath)
            if ($PfxPassword) { $signArgs += @('/p', $PfxPassword) }
        } else {
            $signArgs += @('/sha1', $CertificateThumbprint)
        }
        $signArgs += $outPath
        Write-Host 'Подпись Skillport-Launcher.exe (signtool, SHA-256)…'
        & $signTool @signArgs
        if ($LASTEXITCODE -ne 0) { throw "Подпись завершилась с кодом $LASTEXITCODE." }
    } else {
        Write-Host 'Сборка без подписи кода (сертификат не задан).'
    }

    $info = Get-Item $outPath
    Write-Host ("Готово: {0} ({1:N0} байт)" -f $info.FullName, $info.Length)
}
finally {
    if ($stampFile -and (Test-Path $stampFile)) {
        Remove-Item -Path $stampFile -Force -ErrorAction SilentlyContinue
    }
}
