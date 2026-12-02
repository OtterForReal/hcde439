// Set the joystick horizontal input pin
const int xPin = A0;

// Set the joystick button pin
const int buttonPin = 13;

// Set the LED output pin
const int ledPin = 5;

// Run once when Arduino starts
void setup() {
  // Start serial communication
  Serial.begin(9600);

  // Set the joystick as an input
  pinMode(xPin, INPUT);

  // Set the button as an input with an internal pull-up resistor
  pinMode(buttonPin, INPUT_PULLUP);

  // Set the LED as an output
  pinMode(ledPin, OUTPUT);

  // Turn off the LED at the beginning
  analogWrite(ledPin, 0);
}

// Repeat continuously
void loop() {
  // Read the horizontal joystick position
  int xValue = analogRead(xPin);

  // Read the joystick button state
  int buttonValue = digitalRead(buttonPin);

  // Send the joystick position
  Serial.print(xValue);

  // Separate the two input values
  Serial.print(",");

  // Send the button state
  Serial.println(buttonValue);

  // Check if the webpage has sent data
  if (Serial.available() > 0) {
    // Read the incoming brightness value
    int inByte = Serial.read();

    // Control the physical LED
    analogWrite(ledPin, inByte);
  }

  // Wait 50 milliseconds before reading again
  delay(50);
}