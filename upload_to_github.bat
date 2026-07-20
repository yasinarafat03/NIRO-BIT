@echo off
echo ==========================================
echo Uploading NIRO BIT Website to GitHub...
echo ==========================================
cd /d "%~dp0"

echo 1. Initializing Git Repository...
git init

echo 2. Adding files to staging area...
git add .

echo 3. Creating commit...
git commit -m "Initial commit of NIRO BIT commercial website"

echo 4. Setting default branch to main...
git branch -M main

echo 5. Removing old remote if exists...
git remote remove origin 2>nul

echo 6. Linking to GitHub remote...
git remote add origin https://github.com/yasinarafat03/NIRO-BIT.git

echo 7. Pushing files to main branch...
git push -u origin main

echo ==========================================
echo Completed! Please check your repository.
echo ==========================================
pause
