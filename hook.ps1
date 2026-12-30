# Tells Akame whether each command in THIS window worked. Close the window and it is gone.
param([string]$Folder)
$global:AkameLog=Join-Path $PSScriptRoot 'events.log'
$node=Start-Process node -ArgumentList "`"$PSScriptRoot\akame.js`"","`"$Folder`"",$PID -WindowStyle Hidden -PassThru
$global:AkameId=$node.Id
Register-EngineEvent PowerShell.Exiting -Action { Stop-Process -Id $global:AkameId -ErrorAction SilentlyContinue } | Out-Null
Set-Location $Folder
$Host.UI.RawUI.WindowTitle='code'
$global:AkameSeen=0
function global:prompt {
  $ok=$?
  $h=Get-History -Count 1
  if($h -and $h.Id -ne $global:AkameSeen){
    $global:AkameSeen=$h.Id
    $row=@{ok=[bool]$ok;cmd=$h.CommandLine;dir=(Get-Location).ProviderPath}|ConvertTo-Json -Compress
    try{[IO.File]::AppendAllText($global:AkameLog,$row+"`n")}catch{}
  }
  "$(Split-Path -Leaf (Get-Location)) > "
}
Clear-Host
