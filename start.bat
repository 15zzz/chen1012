@echo off
chcp 65001 >nul
rem 姓名：陈卓然  学号：24001011012
rem 时间：2026-12-01  大模型：DeepSeek-V4.1-Flash

cd /d "%~dp0"

echo ============================================
echo   实习僧校园版 - 启动后台服务
echo   姓名：陈卓然  学号：24001011012
echo ============================================
echo.

echo [1/2] 正在启动本地后台服务器（端口 8000）...
start "chen-backend" cmd /k python -m http.server 8000 --directory frontend

echo [2/2] 正在打开前端首页...
ping -n 3 127.0.0.1 >nul
start "" http://localhost:8000/index.html

echo.
echo 已完成，前端首页：http://localhost:8000/index.html
echo 提示：后台服务器在独立窗口运行，关闭该窗口即可停止服务。
echo.
echo 按任意键退出...
pause >nul
