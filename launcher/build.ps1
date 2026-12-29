#Requires -Version 5.1
<#
.SYNOPSIS
    Собирает Skillport-Launcher.exe встроенным компилятором .NET Framework (csc.exe).
.DESCRIPTION
    Лаунчер не требует установленного .NET SDK: на Windows 10/11 уже есть .NET Framework 4.8
    и компилятор C# 5. На выходе — один самодостаточный exe (~200 КБ) со встроенными шрифтами
    и иконкой приложения.
#>
param(
    [string]$Configuration = 'Release',
    [string]$OutputDir
)

$ErrorActionPreference = 'Stop'

$launcherDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$root = Split-Path -Parent $launcherDir
$srcDir = Join-Path $launcherDir 'src'
$fontsDir = Join-Path $launcherDir 'assets\fonts'
$iconPath = Join-Path $root 'build\icon.ico'
$manifestPath = Join-Path $launcherDir 'app.manifest'

if (-not $OutputDir) { $OutputDir = Join-Path $launcherDir 'bin' }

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

New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
$outPath = Join-Path $OutputDir 'Skillport-Launcher.exe'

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

Get-ChildItem -Path $srcDir -Filter '*.cs' | Sort-Object Name | ForEach-Object {
    $arguments.Add($_.FullName)
}

Write-Host "Сборка Skillport Launcher ($Configuration)…"
& $csc $arguments.ToArray()
if ($LASTEXITCODE -ne 0) { throw "Компиляция завершилась с кодом $LASTEXITCODE." }

$info = Get-Item $outPath
Write-Host ("Готово: {0} ({1:N0} байт)" -f $info.FullName, $info.Length)
