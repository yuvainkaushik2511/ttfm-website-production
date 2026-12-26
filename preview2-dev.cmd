@echo off
cd /d "C:\Users\Admin\ttfm dynamic website - preview2"
set "PATH=C:\Program Files\nodejs;%PATH%"
call npx next dev -p 3001 --webpack
