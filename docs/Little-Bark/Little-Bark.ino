
// ==================================================
// 1. PIN ASSIGNMENTS
// ==================================================

// Joystick and potentiometer
const int xPin = A0;
const int yPin = A1;
const int potPin = A2;
const int buttonPin = 2;

// Health LEDs
const int redPin = 3;
const int yellowPin = 5;
const int greenPin = 6;

// Gameplay indicator
const int whitePin = 7;

// Passive buzzer
const int buzzerPin = 8;


// ==================================================
// 2. VARIABLES
// ==================================================

unsigned long lastSend = 0;
unsigned long lastHeartbeat = 0;

// Send controller data every 30 milliseconds
const int sendInterval = 30;

// Current gameplay information
bool gameActive = false;
int lives = 0;

// Button debounce variables
int buttonState = HIGH;
int lastButtonReading = HIGH;

unsigned long lastDebounceTime = 0;
const int debounceDelay = 25;


// ==================================================
// 3. SETUP
// ==================================================

void setup() {

  // Start serial communication
  Serial.begin(9600);

  // Set input pins
  pinMode(xPin, INPUT);
  pinMode(yPin, INPUT);
  pinMode(potPin, INPUT);

  // Button uses the internal pull-up resistor
  pinMode(buttonPin, INPUT_PULLUP);

  // Set output pins
  pinMode(redPin, OUTPUT);
  pinMode(yellowPin, OUTPUT);
  pinMode(greenPin, OUTPUT);
  pinMode(whitePin, OUTPUT);
  pinMode(buzzerPin, OUTPUT);

  // Turn everything off initially
  resetOutputs();

  lastHeartbeat = millis();
}


// ==================================================
// 4. HEALTH LED INDICATORS
// ==================================================

void updateLEDs() {

  // White LED indicates active gameplay
  digitalWrite(whitePin, gameActive ? HIGH : LOW);

  // Turn off all health LEDs first
  digitalWrite(redPin, LOW);
  digitalWrite(yellowPin, LOW);
  digitalWrite(greenPin, LOW);

  // Only show health during gameplay
  if (!gameActive) {
    return;
  }

  // Three lives = green LED
  if (lives == 3) {
    digitalWrite(greenPin, HIGH);
  }

  // Two lives = yellow LED
  else if (lives == 2) {
    digitalWrite(yellowPin, HIGH);
  }

  // One life = red LED
  else if (lives == 1) {
    digitalWrite(redPin, HIGH);
  }
}


// ==================================================
// 5. RESET CONTROLLER
// ==================================================

void resetOutputs() {

  gameActive = false;
  lives = 0;

  updateLEDs();

  noTone(buzzerPin);
}


// ==================================================
// 6. BUTTON DEBOUNCE
// ==================================================

void updateButton() {

  int reading = digitalRead(buttonPin);

  // Record when the button reading changes
  if (reading != lastButtonReading) {

    lastDebounceTime = millis();
  }

  // Only accept stable button readings
  if (millis() - lastDebounceTime >= debounceDelay) {

    buttonState = reading;
  }

  lastButtonReading = reading;
}


// ==================================================
// 7. SEND CONTROLLER DATA
// ==================================================

void sendControllerData() {

  // Read joystick position
  int xValue = analogRead(xPin);
  int yValue = analogRead(yPin);

  // Read the potentiometer
  int potValue = analogRead(potPin);

  // Send joystick X
  Serial.print(xValue);
  Serial.print(",");

  // Send joystick Y
  Serial.print(yValue);
  Serial.print(",");

  // Send button state
  // 0 = pressed
  // 1 = released
  Serial.print(buttonState);
  Serial.print(",");

  // Send potentiometer value
  Serial.println(potValue);
}


// ==================================================
// 8. SHORT BUZZER SOUND EFFECTS
// ==================================================

void playSound(char event) {

  switch (event) {

    // Game starts
    case 'S':
      tone(buzzerPin, 700, 60);
      break;

    // Collect a normal item
    case 'C':
      tone(buzzerPin, 950, 40);
      break;

    // Thor barks
    case 'B':
      tone(buzzerPin, 350, 60);
      break;

    // Thor takes damage
    case 'D':
      tone(buzzerPin, 250, 70);
      break;

    // Restore a life
    case 'H':
      tone(buzzerPin, 1100, 60);
      break;

    // Victory
    case 'W':
      tone(buzzerPin, 1200, 90);
      break;

    // Game over
    case 'G':
      tone(buzzerPin, 200, 90);
      break;
  }
}


// ==================================================
// 9. RECEIVE COMMANDS FROM THE GAME
// ==================================================

void handleCommand(char command) {

  // Record communication with the browser
  lastHeartbeat = millis();

  switch (command) {

    // Start gameplay
    case 'S':

      gameActive = true;
      lives = 3;

      updateLEDs();
      playSound('S');

      break;


    // Collect an item
    case 'C':

      playSound('C');

      break;


    // Bark
    case 'B':

      playSound('B');

      break;


    // Take damage
    case 'D':

      playSound('D');

      break;


    // Restore health
    case 'H':

      playSound('H');

      break;


    // Three lives remaining
    case '3':

      lives = 3;
      updateLEDs();

      break;


    // Two lives remaining
    case '2':

      lives = 2;
      updateLEDs();

      break;


    // One life remaining
    case '1':

      lives = 1;
      updateLEDs();

      break;


    // Zero lives remaining
    case '0':

      lives = 0;
      updateLEDs();

      break;


    // Victory
    case 'W':

      resetOutputs();
      playSound('W');

      break;


    // Game over
    case 'G':

      resetOutputs();
      playSound('G');

      break;


    // Reset LEDs and buzzer
    case 'R':

      resetOutputs();

      break;


    // Heartbeat
    case 'P':

      lastHeartbeat = millis();

      break;
  }
}


// ==================================================
// 10. MAIN LOOP
// ==================================================

void loop() {

  unsigned long now = millis();

  // Read and debounce the joystick button
  updateButton();

  // Send controller data every 30 milliseconds
  if (now - lastSend >= sendInterval) {

    lastSend = now;

    sendControllerData();
  }

  // Receive commands from the browser
  while (Serial.available() > 0) {

    char command = Serial.read();

    handleCommand(command);
  }

  // Turn everything off if the browser disconnects
  if (millis() - lastHeartbeat > 3000) {

    resetOutputs();
  }
}
