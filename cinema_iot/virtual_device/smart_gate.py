
import json
import urllib.error
import urllib.parse
import urllib.request

import paho.mqtt.client as mqtt

# ==========================================
# CONFIGURATION
# ==========================================

MQTT_BROKER = "localhost"
MQTT_PORT = 1883

# Dia chi backend CINEMAX
API_BASE_URL = "http://localhost:5051"
API_CHECK_IN = f"{API_BASE_URL}/api/Ticket/CheckIn"

GATE_ID = "GATE01"

# MQTT Topics
TOPIC_QR = f"cinemax/gate/{GATE_ID}/qr"
TOPIC_RESULT = f"cinemax/gate/{GATE_ID}/result"
TOPIC_STATUS = f"cinemax/gate/{GATE_ID}/status"

# Thoi gian cho phan hoi tu backend (giay)
HTTP_TIMEOUT = 10

# ==========================================
# GATE SIMULATION
# ==========================================

gate_status = "CLOSED"

def publish_status(client, status):
    """Gui trang thai cong len MQTT."""
    global gate_status

    gate_status = status

    payload = {
        "gateId": GATE_ID,
        "status": gate_status
    }

    client.publish(
        TOPIC_STATUS,
        json.dumps(payload),
        qos=1,
        retain=True
    )

def publish_result(client, qr_code, result, message):
    """Gui ket qua kiem tra ve len MQTT."""
    payload = {
        "gateId": GATE_ID,
        "qrCode": qr_code,
        "result": result,
        "message": message
    }

    client.publish(
        TOPIC_RESULT,
        json.dumps(payload, ensure_ascii=False),
        qos=1
    )

# ==========================================
# BACKEND CHECK-IN
# ==========================================

def check_ticket(qr_code):
    """
    Goi API:
    PUT /api/Ticket/CheckIn?qrCode={qrCode}

    Tra ve:
    (True, message) neu check-in thanh cong.
    (False, message) neu that bai.
    """

    query = urllib.parse.urlencode({
        "qrCode": qr_code
    })

    url = f"{API_CHECK_IN}?{query}"

    request = urllib.request.Request(
        url=url,
        method="PUT"
    )

    try:
        with urllib.request.urlopen(
            request,
            timeout=HTTP_TIMEOUT
        ) as response:

            body = response.read().decode(
                "utf-8",
                errors="replace"
            )

            if response.status == 200:
                return True, body or "Check-in thanh cong!"

            return False, body or "Check-in that bai!"

    except urllib.error.HTTPError as error:
        body = error.read().decode(
            "utf-8",
            errors="replace"
        )

        return False, body or f"HTTP Error {error.code}"

    except urllib.error.URLError as error:
        return False, f"Khong ket noi duoc backend: {error.reason}"

    except TimeoutError:
        return False, "Backend phan hoi qua thoi gian cho phep."

    except Exception as error:
        return False, f"Loi khong xac dinh: {error}"

# ==========================================
# MQTT CALLBACKS
# ==========================================

def on_connect(client, userdata, flags, reason_code, properties):
    if reason_code == 0:
        print("Da ket noi MQTT Broker!")
        client.subscribe(TOPIC_QR, qos=1)

        publish_status(client, "CLOSED")

        print(f"Smart Gate {GATE_ID} da san sang!")
        print(f"Dang cho ma QR tai topic: {TOPIC_QR}")

    else:
        print("Ket noi MQTT that bai:", reason_code)

def on_message(client, userdata, message):
    qr_code = message.payload.decode(
        "utf-8",
        errors="replace"
    ).strip()

    if not qr_code:
        print("Ma QR rong, bo qua.")
        return

    print("\n--------------------------------")
    print("Nhan duoc ma QR:", qr_code)
    print("Dang kiem tra ve voi backend...")

    # Moi lan quet, cong mac dinh o trang thai dong
    publish_status(client, "CLOSED")

    is_valid, response_message = check_ticket(qr_code)

    if is_valid:
        print("KET QUA: VE HOP LE")
        print("Thong diep:", response_message)

        # Mo cong khi backend check-in thanh cong
        publish_status(client, "OPEN")

        publish_result(
            client,
            qr_code,
            "ALLOW",
            response_message
        )

        print("SMART GATE: MO CONG")

    else:
        print("KET QUA: TU CHOI VE")
        print("Thong diep:", response_message)

        # Khong mo cong neu ve khong hop le
        publish_status(client, "CLOSED")

        publish_result(
            client,
            qr_code,
            "DENY",
            response_message
        )

        print("SMART GATE: GIU CONG DONG")

    print("--------------------------------")

# ==========================================
# MAIN
# ==========================================

def main():
    client = mqtt.Client(
        callback_api_version=mqtt.CallbackAPIVersion.VERSION2,
        client_id=f"CINEMAX_{GATE_ID}"
    )

    client.on_connect = on_connect
    client.on_message = on_message

    print("Dang ket noi MQTT Broker...")

    try:
        client.connect(
            MQTT_BROKER,
            MQTT_PORT,
            keepalive=60
        )

        client.loop_forever()

    except KeyboardInterrupt:
        print("\nDang dung Smart Gate...")

    except Exception as error:
        print("Loi Smart Gate:", error)

    finally:
        client.disconnect()
        print("Smart Gate da dung.")

if __name__ == "__main__":
    main()