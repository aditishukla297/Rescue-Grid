# Hardware and connections

## Build photo

<img src="hardware-prototype.jpeg" alt="RescueGrid physical prototype" width="280">

## Hardware illustration

<img src="hardware-illustration.png" alt="RescueGrid hardware illustration" width="280">

AI-enhanced illustration for presentation use.

## Parts

The build uses an ESP32 development board, L298N dual H-bridge, NEO-6M GPS module with ceramic antenna, HC-SR04 ultrasonic sensor, 3-pin buzzer, 2-slot 18650 holder, four BO DC gear motors, four 65 mm wheels, a 4WD acrylic chassis and Dupont jumper wires. Example prices appear in the [README](../README.md).

## Connection guide

This is a functional connection diagram. Check the actual board labels and the team's firmware for the exact GPIO assignments before wiring.

```text
NEO-6M TX ---------> ESP32 UART RX
NEO-6M GND -------- ESP32 GND
ESP32 GPIO --------> HC-SR04 TRIG
HC-SR04 ECHO ------> level protection ------> ESP32 GPIO
HC-SR04 GND ------- ESP32 GND
ESP32 GPIO --------> buzzer signal
ESP32 control -----> L298N inputs
L298N outputs -----> motor channels
Battery supply ----> motor driver power input
ESP32 Wi-Fi -------> FastAPI device event endpoint
```

Disconnect power before changing connections. Check each module's supply voltage and current requirements. ESP32 GPIO uses 3.3 V logic. Protect its input if the ultrasonic echo is 5 V. Check buzzer voltage and whether a driver is needed. Use a suitable regulated supply for the ESP32 and a protected battery system with an appropriate charger. Connect signal grounds together. Check motor stall current against the driver and battery ratings before connecting four motors to the two driver channels.

The original Arduino sketch, exact pin assignments and verified power wiring are needed to reproduce this particular build. Keep Wi-Fi passwords out of committed firmware. The [sample event](../data/sample-device-event.json) can be used to exercise the software API independently.

## Reference firmware and pin plan

The [reference sketch](../firmware/rescuegrid_reference/rescuegrid_reference.ino) is a new example for a classic ESP32 DevKit with a WROOM module. It reports GPS and distance, sounds an active-high buzzer for nearby objects and holds motor inputs low. It has not been tested on the physical build. It does not drive the motors.

| Connection | Reference ESP32 pin |
| --- | --- |
| GPS TX to ESP32 RX | GPIO 16 |
| HC-SR04 TRIG | GPIO 25 |
| HC-SR04 ECHO through level protection | GPIO 26 |
| Active buzzer signal | GPIO 27 |
| L298N IN1, IN2, IN3, IN4 | GPIO 18, 19, 21, 22 |

The GPS module and sensor need the supplies specified by their board manufacturers. Connect signal grounds. Check buzzer compatibility and motor current ratings. Leave the motor supply disconnected during sensor testing. The sketch assumes a 9600-baud GPS output.

In Arduino IDE, install the ESP32 board package and the TinyGPSPlus library. Open the sketch folder, copy `secrets.example.h` to `secrets.h`, and enter the trusted LAN Wi-Fi and API address. Select the matching ESP32 board and port, upload, and open Serial Monitor at 115200 baud. Test outdoors with a clear sky view. Confirm a valid fix and a successful HTTP response. The API must be reachable from the device. Confirm the pin plan against the actual board before wiring.
