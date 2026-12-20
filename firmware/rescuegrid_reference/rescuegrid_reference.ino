// Reference sensor telemetry for a classic ESP32 DevKit / WROOM board.
// Verify the board pinout and voltages before connecting hardware.
#include <WiFi.h>
#include <HTTPClient.h>
#include <TinyGPSPlus.h>
#include "secrets.h"

TinyGPSPlus gps;
HardwareSerial gpsSerial(2);
constexpr int GPS_RX = 16;
constexpr int TRIG = 25;
constexpr int ECHO = 26;  // Use a divider or level shifter for a 5 V echo.
constexpr int BUZZER = 27;  // Active buzzer module, active HIGH.
constexpr int MOTOR_INPUTS[] = {18, 19, 21, 22};
constexpr unsigned long SEND_INTERVAL_MS = 5000;
unsigned long lastSend = 0;
unsigned long lastConnect = 0;

void setup() {
  Serial.begin(115200);
  gpsSerial.begin(9600, SERIAL_8N1, GPS_RX, -1);
  pinMode(TRIG, OUTPUT);
  digitalWrite(TRIG, LOW);
  pinMode(ECHO, INPUT);
  pinMode(BUZZER, OUTPUT);
  digitalWrite(BUZZER, LOW);
  // Keep the motor driver stopped in this reference sketch.
  for (int pin : MOTOR_INPUTS) {
    pinMode(pin, OUTPUT);
    digitalWrite(pin, LOW);
  }
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
}

float readDistanceCm() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long duration = pulseIn(ECHO, HIGH, 30000);
  return duration ? duration * 0.0343f / 2.0f : -1.0f;
}

void sendEvent() {
  bool valid = gps.location.isValid() && gps.location.age() < 10000;
  float distance = readDistanceCm();
  digitalWrite(BUZZER, distance > 0 && distance < 30 ? HIGH : LOW);

  char lat[32] = "null", lng[32] = "null", dist[32] = "null";
  if (valid) {
    snprintf(lat, sizeof(lat), "%.7f", gps.location.lat());
    snprintf(lng, sizeof(lng), "%.7f", gps.location.lng());
  }
  if (distance > 0) snprintf(dist, sizeof(dist), "%.2f", distance);
  unsigned long satellites = gps.satellites.isValid() ? gps.satellites.value() : 0;
  char body[320];
  snprintf(body, sizeof(body),
    "{\"device_id\":\"RESCUEGRID-CAR-01\",\"latitude\":%s,\"longitude\":%s,"
    "\"gps_valid\":%s,\"event\":\"LOCATION_UPDATE\",\"satellites\":%lu,\"distance_cm\":%s}",
    lat, lng, valid ? "true" : "false", satellites, dist);
  Serial.printf("GPS valid: %s, satellites: %lu, distance: %s cm\n",
                valid ? "yes" : "no", satellites, dist);
  if (WiFi.status() != WL_CONNECTED) return;
  HTTPClient http;
  if (!http.begin(DEVICE_EVENT_URL)) return;
  http.setTimeout(2500);
  http.addHeader("Content-Type", "application/json");
  int status = http.POST(String(body));
  Serial.printf("HTTP response: %d\n", status);
  http.end();
}

void loop() {
  while (gpsSerial.available()) gps.encode(gpsSerial.read());
  unsigned long now = millis();
  if (WiFi.status() != WL_CONNECTED && now - lastConnect >= 15000) {
    lastConnect = now;
    WiFi.reconnect();
  }
  if (now - lastSend >= SEND_INTERVAL_MS) {
    lastSend = now;
    sendEvent();
  }
}
