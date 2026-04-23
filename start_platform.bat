@echo off
echo ====================================================
echo Starting ENERCHAIN Smart Grid Platform...
echo ====================================================

echo [1/5] Starting Local Blockchain Node...
start cmd /k "cd blockchain && npx hardhat node"
ping 127.0.0.1 -n 6 > nul

echo [2/5] Deploying Smart Contracts...
start cmd /k "cd blockchain && npx hardhat ignition deploy ./ignition/modules/ENERCHAIN.js --network localhost"
ping 127.0.0.1 -n 6 > nul

echo [3/5] Starting Backend Server...
start cmd /k "cd backend && npm run start"
ping 127.0.0.1 -n 3 > nul

echo [4/5] Starting Python Middleware and IoT Simulator...
start cmd /k "cd python_services && .\venv\Scripts\activate && python middleware.py"
start cmd /k "cd python_services && .\venv\Scripts\activate && python iot_simulator.py"

echo [5/5] Starting React Frontend Web App...
start cmd /k "cd frontend && npm run dev"

echo ====================================================
echo Platform initiated! 
echo Frontend is accessible at: http://localhost:5173
echo ====================================================
