@echo off
rem Double-cliquer pour voir le site en local, galeries photo comprises.
title Apercu du portfolio
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0apercu-local.ps1"
