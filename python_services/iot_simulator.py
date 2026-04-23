import time
import json
import random
import paho.mqtt.client as mqtt
from paho.mqtt.enums import CallbackAPIVersion
import threading
import os

MQTT_BROKER = "test.mosquitto.org"
MQTT_PORT = 1883
MQTT_TOPIC = "smartgrid/iot/data"

# Hardcoded Mappings from User Seeding (Fallbacks)
G_USERS = [
    {"id": "6623d3873966000000000001", "role": "Consumer", "name": "Consumer_1"},
    {"id": "6623d3873966000000000002", "role": "Consumer", "name": "Consumer_2"},
    {"id": "6623d3873966000000000003", "role": "Consumer", "name": "Consumer_3"},
    {"id": "6623d3873966000000000004", "role": "Consumer", "name": "Consumer_4"},
    {"id": "6623d3873966000000000005", "role": "Consumer", "name": "Consumer_5"},
    {"id": "6623d3873966000000000006", "role": "Prosumer", "name": "Prosumer_1"},
    {"id": "6623d3873966000000000007", "role": "Prosumer", "name": "Prosumer_2"},
    {"id": "6623d3873966000000000008", "role": "Prosumer", "name": "Prosumer_3"},
]

# Scenarios
SCENARIOS = {
    "1": "NORMAL (Random Demand/Supply)",
    "2": "DEMAND_SPIKE (Sudden high load)",
    "3": "ENERGY_SHORTAGE (No prosumer generation)",
    "4": "EXCESS_SUPPLY (High prosumer output)",
    "5": "BURST (Rapid transaction firing)"
}

current_scenario = "1"
running = True

def generate_data(user, scenario):
    voltage = round(random.uniform(225.0, 235.0), 2)
    current = 0.0
    if scenario == "1": # Normal
        if user["role"] == "Prosumer": current = round(random.uniform(-5.0, 5.0), 2)
        else: current = round(random.uniform(2.0, 8.0), 2)
    elif scenario == "2": # Spike
        if user["role"] == "Consumer": current = round(random.uniform(15.0, 25.0), 2)
        else: current = round(random.uniform(2.0, 5.0), 2)
    elif scenario == "3": # Shortage
        current = round(random.uniform(5.0, 15.0), 2)
    elif scenario == "4": # Excess
        if user["role"] == "Prosumer": current = round(random.uniform(-25.0, -15.0), 2)
        else: current = round(random.uniform(1.0, 3.0), 2)
    elif scenario == "5": # Burst
        if user["role"] == "Prosumer": current = -12.0
        else: current = round(random.uniform(2.0, 5.0), 2)

    power = round(voltage * current, 2)
    energy = round(abs(power) * (5 / 3600), 4)

    return {
        "userId": user["id"],
        "voltage": voltage,
        "current": current,
        "power": power,
        "energy": energy
    }

def simulator_thread():
    global current_scenario, running
    client = mqtt.Client(CallbackAPIVersion.VERSION2, client_id="stress_sim_" + str(random.randint(1000, 9999)))
    client.connect(MQTT_BROKER, MQTT_PORT, 60)
    client.loop_start()

    print(f"\nGrid Simulation Started with {len(G_USERS)} nodes.")
    
    while running:
        interval = 5 if current_scenario != "5" else 1.5
        for user in G_USERS:
            data = generate_data(user, current_scenario)
            payload = json.dumps(data)
            client.publish(MQTT_TOPIC, payload)
        
        print(f"[SCENARIO:{current_scenario}] Grid Pulse Sent ({time.strftime('%H:%M:%S')})")
        time.sleep(interval)

    client.loop_stop()
    client.disconnect()

if __name__ == "__main__":
    try:
        path = os.path.join(os.path.dirname(__file__), "..", "backend", "user_ids.json")
        if os.path.exists(path):
            with open(path, 'r') as f:
                raw = f.read().strip()
                if raw.startswith('['):
                    new_users = json.loads(raw)
                    if len(new_users) > 0:
                        G_USERS = new_users
                        print(f"Linked to {len(G_USERS)} database users.")
    except Exception as e:
        print(f"Could not load DB IDs, using fallbacks: {e}")

    sim = threading.Thread(target=simulator_thread)
    sim.daemon = True
    sim.start()

    print("\n--- ENERCHAIN GRID STRESS SIMULATOR ---")
    for k, v in SCENARIOS.items():
        print(f"[{k}] {v}")
    print("[Q] Quit")

    try:
        while True:
            choice = input("\nSelect Scenario > ").upper()
            if choice == 'Q':
                running = False
                break
            if choice in SCENARIOS:
                current_scenario = choice
                print(f"Switching to {SCENARIOS[choice]}...")
            else:
                print("Invalid Choice")
    except KeyboardInterrupt:
        running = False
    
    print("\nSimulation Terminated.")
