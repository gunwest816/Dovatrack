param([string]$Package)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
node build.mjs --windows
if ($LASTEXITCODE) { throw 'HTML build failed' }

$version = '1.0.2903.40'
if (!$Package) {
    $Package = Join-Path $PSScriptRoot 'build\WebView2.zip'
    if (!(Test-Path -LiteralPath $Package)) {
        $url = "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg"
        Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $Package
    }
}
if ((Get-FileHash -LiteralPath $Package -Algorithm SHA256).Hash -ne 'EF128016DD1E51C59178C827ED5B8AA3322C57AFA8675D930F8109505542AD74') {
    throw 'Unexpected WebView2 package. Check the package version and file integrity.'
}
$dest = New-Item -ItemType Directory -Force -Path 'dist'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = [IO.Compression.ZipFile]::OpenRead((Resolve-Path -LiteralPath $Package).Path)
try {
    $files = @('lib/net462/Microsoft.Web.WebView2.Core.dll',
               'lib/net462/Microsoft.Web.WebView2.WinForms.dll',
               'runtimes/win-x64/native/WebView2Loader.dll','LICENSE.txt','NOTICE.txt')
    foreach ($name in $files) {
        $entry = $archive.GetEntry($name)
        $file = Join-Path $dest.FullName $entry.Name
        [IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $file, $true)
    }
} finally { $archive.Dispose() }
Copy-Item -LiteralPath 'vendor\fzstd-LICENSE.txt' -Destination $dest.FullName
$compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
& $compiler /nologo /target:winexe /platform:x64 /optimize+ /codepage:65001 /r:System.Windows.Forms.dll /r:System.Drawing.dll /r:System.Web.Extensions.dll /r:System.IO.Compression.dll /r:dist\Microsoft.Web.WebView2.Core.dll /r:dist\Microsoft.Web.WebView2.WinForms.dll /resource:build\app.html,app.html /win32icon:windows\Dovatrack.ico /out:dist\Dovatrack.exe windows\Hub.cs
if ($LASTEXITCODE) { throw 'Windows compilation failed' }
Write-Output 'Built dist\Dovatrack.exe'
