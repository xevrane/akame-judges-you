@echo off
rem Opens a terminal that Akame watches. Drag a folder onto this file to use your own project.
setlocal
where node >nul 2>nul || (echo Akame needs Node.js. Get it from https://nodejs.org and try again. & pause & exit /b 1)
if not exist "%~dp0node_modules\@napi-rs\canvas" (echo First start: installing, one moment... & pushd "%~dp0" & call npm install --no-fund --no-audit & popd)
if not exist "%~dp0node_modules\@napi-rs\canvas" (echo The install failed. & pause & exit /b 1)
if not exist "%~dp0AkameWindow.exe" call "%~dp0build.cmd"
if not exist "%~dp0AkameWindow.exe" (echo The build failed. & pause & exit /b 1)
set "DIR=%~1"
if "%DIR%"=="" set "DIR=%~dp0demo"
start "code" powershell -NoLogo -NoExit -ExecutionPolicy Bypass -File "%~dp0hook.ps1" -Folder "%DIR%"
