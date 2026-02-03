@echo off
REM Package Script for SnippetVault Extension (Windows)
REM This script packages the extension for distribution

setlocal enabledelayedexpansion

set EXTENSION_DIR=%~dp0
set OUTPUT_DIR=%EXTENSION_DIR%dist
for /f "tokens=2 delims=:, " %%a in ('findstr /C:"\"version\"" "%EXTENSION_DIR%manifest.json"') do set VERSION=%%~a
set ZIP_NAME=snippetvault-extension-v%VERSION%.zip

echo ======================================
echo SnippetVault Extension Packager
echo ======================================
echo.
echo Extension Directory: %EXTENSION_DIR%
echo Version: %VERSION%
echo.

REM Create output directory if it doesn't exist
if not exist "%OUTPUT_DIR%" mkdir "%OUTPUT_DIR%"

REM Remove old package if exists
if exist "%OUTPUT_DIR%\%ZIP_NAME%" (
    echo Removing old package...
    del "%OUTPUT_DIR%\%ZIP_NAME%"
)

echo Creating package...

REM Check if PowerShell is available for compression
where powershell >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    REM Use PowerShell to create zip
    powershell -Command "& {Compress-Archive -Path '%EXTENSION_DIR%manifest.json','%EXTENSION_DIR%popup.html','%EXTENSION_DIR%popup.css','%EXTENSION_DIR%popup.js','%EXTENSION_DIR%background.js','%EXTENSION_DIR%contentScript.js','%EXTENSION_DIR%config.js','%EXTENSION_DIR%images','%EXTENSION_DIR%README.md','%EXTENSION_DIR%CHANGELOG.md' -DestinationPath '%OUTPUT_DIR%\%ZIP_NAME%' -Force}"
    
    if !ERRORLEVEL! EQU 0 (
        echo.
        echo [32m✓ Package created successfully![0m
        echo.
        echo Output: %OUTPUT_DIR%\%ZIP_NAME%
        echo.
        echo Next steps:
        echo 1. Test the extension in developer mode
        echo 2. Upload to Chrome Web Store or Firefox Add-ons
        echo 3. Fill out the store listing with description and screenshots
        echo.
    ) else (
        echo.
        echo [31m✗ Error creating package[0m
        exit /b 1
    )
) else (
    echo.
    echo [33mPowerShell not found. Please install 7-Zip or WinRAR and create the package manually.[0m
    echo.
    echo Include these files:
    echo - manifest.json
    echo - popup.html, popup.css, popup.js
    echo - background.js
    echo - contentScript.js
    echo - config.js
    echo - images folder
    echo - README.md
    echo - CHANGELOG.md
    echo.
)

pause
