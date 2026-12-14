@echo off
chcp 65001 >nul
cd /d "%~dp0"
set "PY=runtime\python\python.exe"
if not exist "%PY%" set "PY=python"
echo 正在启动 津梁 · 投稿中控台 ...
"%PY%" server.py
pause
