@echo off
rem Builds AkameWindow.exe from window.cs with the C# compiler that ships with Windows.
setlocal
cd /d "%~dp0"
set "CSC=%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if not exist "%CSC%" set "CSC=%WINDIR%\Microsoft.NET\Framework\v4.0.30319\csc.exe"
if not exist "%CSC%" echo Could not find the .NET Framework 4 compiler. & exit /b 1
"%CSC%" /nologo /target:winexe /unsafe /optimize /out:AkameWindow.exe /r:System.Windows.Forms.dll /r:System.Drawing.dll window.cs
