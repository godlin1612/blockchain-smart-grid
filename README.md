# Blockchain-Enhanced Smart Grid System

> **Patent No. 202541046826** — Published 2025

A peer-to-peer energy trading prototype that combines IoT sensor data with an Ethereum smart contract layer to enable transparent, automated energy transactions between prosumers on a local grid.

---

## Problem statement

Traditional energy grids are centralised — consumers cannot trade surplus energy directly with neighbours, and billing is opaque. This project eliminates the middleman using blockchain-verified metering and automated settlement via smart contracts.

---

## Architecture

```
[ACS712 Sensor] ──UART──▶ [Arduino UNO]
                                │
                           [ESP8266 NodeMCU]
                                │  MQTT
                           [HiveMQ Broker]
                                │
                    ┌───────────┴────────────┐
               [Python / Web3.py]     [Blynk IoT Dashboard]
                    │
              [Ganache / Solidity]
              (EnergyTrade.sol)
                    │
              [Streamlit UI]
```

- **Hardware layer** — ACS712 current sensor reads energy data; Arduino UNO processes it; ESP8266 NodeMCU transmits over Wi-Fi via MQTT.
- **Broker** — HiveMQ cloud broker routes real-time telemetry.
- **Blockchain layer** — Python script subscribes to MQTT, calls `EnergyTrade.sol` on Ganache local testnet via Web3.py. Each transaction is recorded on-chain.
- **Dashboard** — Blynk app for real-time monitoring; Streamlit UI for trade history and analytics.

---

## Tech stack

| Layer | Technology |
|---|---|
| Microcontroller | Arduino UNO, ESP8266 NodeMCU |
| Sensor | ACS712 current sensor |
| Protocol | MQTT (paho-mqtt) |
| Broker | HiveMQ Cloud |
| Blockchain | Ethereum (Ganache local testnet) |
| Smart contract | Solidity, Remix IDE |
| Backend | Python, Web3.py |
| IoT dashboard | Blynk IoT |
| Analytics UI | Streamlit |
| Languages | Python, Solidity, C (Arduino) |

---

## Smart contract — EnergyTrade.sol (overview)

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract EnergyTrade {
    struct Trade {
        address seller;
        address buyer;
        uint256 units;      // in Wh
        uint256 priceWei;
        uint256 timestamp;
    }

    Trade[] public trades;

    event TradeExecuted(address indexed seller, address indexed buyer, uint256 units, uint256 priceWei);

    function executeTrade(address buyer, uint256 units, uint256 priceWei) external {
        trades.push(Trade(msg.sender, buyer, units, priceWei, block.timestamp));
        emit TradeExecuted(msg.sender, buyer, units, priceWei);
    }

    function getTradeCount() external view returns (uint256) {
        return trades.length;
    }
}
```

---

## Setup & run

### Prerequisites
- Arduino IDE
- Node.js + Truffle (or Ganache desktop)
- Python 3.9+

### 1. Flash Arduino

Open `firmware/energy_meter.ino` in Arduino IDE. Update Wi-Fi credentials and HiveMQ broker details in `config.h`. Upload to Arduino UNO.

### 2. Start local blockchain

```bash
npx ganache --deterministic
```

### 3. Deploy smart contract

```bash
cd contracts
# Compile in Remix IDE and deploy to Ganache at localhost:7545
# Copy contract address into config.py
```

### 4. Install Python dependencies

```bash
pip install web3 paho-mqtt streamlit
```

### 5. Run the backend

```bash
python src/mqtt_listener.py
```

### 6. Launch dashboard

```bash
streamlit run src/dashboard.py
```

---

## Results

- Successfully recorded energy transactions on-chain with sub-second MQTT latency
- Smart contract executes and logs trades immutably on Ganache testnet
- Blynk dashboard shows real-time energy consumption per node
- Streamlit UI renders full trade history from blockchain

---

## Patent

**Title:** Blockchain-Enhanced Smart Grid System for Peer-to-Peer Energy Trading  
**Patent No.:** 202541046826  
**Filed:** 2025  
**Inventors:** Godlin Ashika et al.  
**Institution:** Sri Sairam Engineering College, Chennai

---

## Authors

| Name | GitHub |
|---|---|
| **Godlin Ashika** | [godlin1612](https://github.com/godlin1612) |
| **Govindavasan B** | — |
| **Vishwa R K** | — |

B.E. ECE — Sri Sairam Engineering College, Chennai  
Contact: ashika.godlin@gmail.com
