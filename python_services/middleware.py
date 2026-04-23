import json
import time
import requests
import paho.mqtt.client as mqtt
from paho.mqtt.enums import CallbackAPIVersion
from web3 import Web3
from dotenv import load_dotenv
import os
import threading
import queue

# Load environment variables
load_dotenv()

MQTT_BROKER = os.getenv("MQTT_BROKER", "test.mosquitto.org")
MQTT_PORT = int(os.getenv("MQTT_PORT", 1883))
MQTT_TOPIC = os.getenv("MQTT_TOPIC", "smartgrid/iot/data")
BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:5000/api/iot/log")

# Web3 Configuration
W3_PROVIDER = os.getenv("W3_PROVIDER", "http://127.0.0.1:8545")
CONTRACT_ADDRESS = os.getenv("CONTRACT_ADDRESS")
ADMIN_PRIVATE_KEY = os.getenv("ADMIN_PRIVATE_KEY")
PROSUMER_PRIVATE_KEY = os.getenv("PROSUMER_PRIVATE_KEY")

w3 = Web3(Web3.HTTPProvider(W3_PROVIDER))

accumulated_excess_energy = 0.0
tx_queue = queue.Queue()

abi = []
try:
    with open('../blockchain/artifacts/contracts/SmartGrid.sol/SmartGrid.json', 'r') as f:
        contract_data = json.load(f)
        abi = contract_data['abi']
except Exception as e:
    print(f"Could not load ABI: {e}")

smart_grid_contract = w3.eth.contract(address=CONTRACT_ADDRESS, abi=abi) if abi and CONTRACT_ADDRESS else None

def blockchain_worker():
    print("Blockchain Worker Thread Started")
    if not PROSUMER_PRIVATE_KEY:
        print("Error: PROSUMER_PRIVATE_KEY not found in .env")
        return

    prosumer_account = w3.eth.account.from_key(PROSUMER_PRIVATE_KEY)
    
    while True:
        try:
            amount_to_sell = tx_queue.get()
            if amount_to_sell is None: break
            
            print(f"Processing TX: {amount_to_sell} kWh to Blockchain...")
            
            nonce = w3.eth.get_transaction_count(prosumer_account.address)
            tx = smart_grid_contract.functions.addEnergyToSell(amount_to_sell).build_transaction({
                'from': prosumer_account.address,
                'nonce': nonce,
                'gas': 2000000,
                'gasPrice': w3.eth.gas_price
            })
            
            signed_tx = w3.eth.account.sign_transaction(tx, private_key=PROSUMER_PRIVATE_KEY)
            tx_hash = w3.eth.send_raw_transaction(signed_tx.raw_transaction)
            print(f"TX Sent! Hash: {tx_hash.hex()}")
            
            tx_queue.task_done()
        except Exception as e:
            print(f"Blockchain TX Error: {e}")
            tx_queue.task_done()

def handle_excess_energy_blockchain(energy_chunk):
    global accumulated_excess_energy
    if not smart_grid_contract: return
    
    accumulated_excess_energy += energy_chunk
    if accumulated_excess_energy >= 0.1:
        amount_to_sell = int(accumulated_excess_energy * 10) / 10.0 # Keeping it as floats or ints as per contract
        # Our contract takes uint256 _amount (usually kW or kWh * 10^?)
        # Let's just pass the raw integer value of (kWh * 100) to represent 0.01 increments if the contract supports it
        # Actually, let's keep it simple: any reach of 0.1 triggers 1 "unit"
        tx_queue.put(1) 
        accumulated_excess_energy = 0.0

def on_connect(client, userdata, flags, reason_code, properties):
    if reason_code == 0:
        print(f"Middleware Connected to MQTT ({MQTT_BROKER})!")
        client.subscribe(MQTT_TOPIC)
    else:
        print(f"Failed to connect, return code {reason_code}")

def on_message(client, userdata, msg):
    try:
        payload = json.loads(msg.payload.decode('utf-8'))
        try:
            requests.post(BACKEND_URL, json=payload, timeout=2)
        except Exception:
            pass
            
        if payload.get("power", 0) < 0:
            energy_generated = payload.get("energy", 0)
            handle_excess_energy_blockchain(energy_generated)
    except json.JSONDecodeError:
        pass

if __name__ == "__main__":
    worker = threading.Thread(target=blockchain_worker, daemon=True)
    worker.start()

    client = mqtt.Client(CallbackAPIVersion.VERSION2, client_id="smartgrid_middleware_stress")
    client.on_connect = on_connect
    client.on_message = on_message

    print(f"Using Blockchain Provider: {W3_PROVIDER}")
    print(f"Contract: {CONTRACT_ADDRESS}")

    try:
        client.connect(MQTT_BROKER, MQTT_PORT, 60)
        client.loop_forever()
    except KeyboardInterrupt:
        print("\nShutting down middleware...")
        tx_queue.put(None)
