# Builds release\Akame.exe: one file with her code, Node.js and the drawing library inside.
# Needs Node.js, and `npm ci` first. The C# compiler comes with Windows.
param([string]$Version=(Get-Content "$PSScriptRoot\..\package.json" -Raw|ConvertFrom-Json).version)
$ErrorActionPreference='Stop';$root=Split-Path $PSScriptRoot;$out="$root\release";$box="$out\files"
if(Test-Path $box){Remove-Item $box -Recurse -Force};New-Item -ItemType Directory -Force "$box\node_modules\@napi-rs","$box\fonts"|Out-Null
$node=(Get-Command node.exe).Source
Copy-Item $node "$box\node.exe";Copy-Item "$root\akame.js","$root\mascot.js","$root\LICENSE" $box;Copy-Item "$root\fonts\*" "$box\fonts"
Copy-Item "$root\node_modules\@napi-rs\canvas","$root\node_modules\@napi-rs\canvas-win32-x64-msvc" "$box\node_modules\@napi-rs" -Recurse
$license=Join-Path (Split-Path $node) 'LICENSE';if(Test-Path $license){Copy-Item $license "$box\node-license.txt"}else{'Node.js license: https://github.com/nodejs/node/blob/main/LICENSE'|Out-File "$box\node-license.txt" -Encoding ascii}
Add-Type -AssemblyName System.IO.Compression.FileSystem;if(Test-Path "$out\app.zip"){Remove-Item "$out\app.zip"}
[IO.Compression.ZipFile]::CreateFromDirectory($box,"$out\app.zip",'Optimal',$false)
"using System.Reflection;[assembly:AssemblyVersion(`"$Version.0`")][assembly:AssemblyFileVersion(`"$Version.0`")]"|Out-File "$out\version.cs" -Encoding utf8
$net="$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319"
& "$net\csc.exe" /nologo /target:winexe /platform:x64 /unsafe /optimize /main:App "/out:$out\Akame.exe" "/win32icon:$PSScriptRoot\akame.ico" "/resource:$out\app.zip,app.zip" "/resource:$PSScriptRoot\setup.png,setup.png" /r:System.Windows.Forms.dll /r:System.Drawing.dll /r:System.IO.Compression.dll /r:System.IO.Compression.FileSystem.dll "$PSScriptRoot\app.cs" "$PSScriptRoot\ears.cs" "$root\window.cs" "$out\version.cs"
if($LASTEXITCODE){exit $LASTEXITCODE}
Remove-Item $box -Recurse -Force;Remove-Item "$out\app.zip","$out\version.cs"
'{0}: {1:n1} MB' -f "$out\Akame.exe",((Get-Item "$out\Akame.exe").Length/1MB)
