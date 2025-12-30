@echo off
REM Batch script to push files to GitHub repository
REM Run this script: push-to-github.bat

echo Checking git status...

REM Check if git is initialized
if not exist ".git" (
    echo Initializing git repository...
    git init
)

REM Check if remote exists and add/update it
git remote get-url origin >nul 2>&1
if errorlevel 1 (
    echo Adding remote repository...
    git remote add origin https://github.com/Ikiri1/TG-RL.git
) else (
    echo Updating remote URL...
    git remote set-url origin https://github.com/Ikiri1/TG-RL.git
)

echo Adding all files...
git add .

echo Committing changes...
git commit -m "Update files for Telegram Mini App deployment"

echo Pushing to GitHub...
git branch -M main
git push -u origin main

echo Done! Files pushed to GitHub.
pause

