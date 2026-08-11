@echo off
REM Ders Programi'ni baslatir. Bu dosyaya cift tiklamaniz yeterlidir.
chcp 65001 >nul
cd /d "%~dp0"
cls

where py >nul 2>nul
if %errorlevel%==0 goto calistir_py

where python >nul 2>nul
if %errorlevel%==0 goto calistir_python

goto python_yok

:calistir_py
py -3 server.py
goto son

:calistir_python
python server.py
goto son

:python_yok
echo.
echo   Python bulunamadi.
echo.
echo   1. https://www.python.org/downloads/ adresinden Python 3 kurun.
echo   2. Kurulum ekraninda "Add Python to PATH" secenegini MUTLAKA isaretleyin.
echo   3. Bilgisayari yeniden baslatip bu dosyaya tekrar cift tiklayin.
echo.

:son
pause
