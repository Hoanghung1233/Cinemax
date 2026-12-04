"""CINEMAX virtual room-light device.

Run one process per room, for example on Windows:
  set ROOM_ID=1
  set MQTT_BROKER=localhost
  python room_light.py

The device listens for manual ON/OFF commands and publishes its acknowledged
state. It does not automate lighting based on showtimes.
"""

import os
import paho.mqtt.client as mqtt

BROKER = os.getenv("MQTT_BROKER", "localhost")
PORT = int(os.getenv("MQTT_PORT", "1883"))
ROOM_ID = os.getenv("ROOM_ID", "1").strip()
TOPIC_COMMAND = f"cinemax/room/{ROOM_ID}/light/set"
TOPIC_STATUS = f"cinemax/room/{ROOM_ID}/light/status"
light_status = "OFF"


def on_connect(client, userdata, flags, reason_code, properties=None):
    if reason_code == 0:
        print(f"Da ket noi MQTT: phong {ROOM_ID}")
        client.subscribe(TOPIC_COMMAND, qos=1)
        # Report the current simulated device state after every reconnect.
        client.publish(TOPIC_STATUS, light_status, qos=1, retain=True)
    else:
        print("Ket noi MQTT that bai:", reason_code)


def on_message(client, userdata, message):
    global light_status
    command = message.payload.decode("utf-8").strip().upper()
    if command not in ("ON", "OFF"):
        print("Lenh khong hop le:", command)
        return

    light_status = command
    print(f"Den phong {ROOM_ID}: {'DA BAT' if command == 'ON' else 'DA TAT'}")
    # This is the device acknowledgement consumed by the admin dashboard.
    client.publish(TOPIC_STATUS, light_status, qos=1, retain=True)


def main():
    client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id=f"CINEMAX_ROOM_{ROOM_ID}_LIGHT")
    client.on_connect = on_connect
    client.on_message = on_message
    print(f"Dang ket noi MQTT Broker {BROKER}:{PORT}...")
    client.connect(BROKER, PORT, 60)
    print(f"Thiet bi den phong {ROOM_ID} san sang. Dang cho lenh ON/OFF...")
    client.loop_forever()


if __name__ == "__main__":
    main()
