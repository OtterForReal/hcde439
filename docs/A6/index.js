// Set the serial communication speed
const BAUD_RATE = 9600;

// Store the serial port and connection button
let port, connectBtn;

// Store the joystick reading and center position
let joystickX = 512;
let centerX = 512;

// Track whether calibration is finished
let calibrated = false;

// Store the current and previous button states
let buttonValue = 1;
let lastButton = 1;

// Store the spaceship position
let shipX;
let shipY;

// Set the spaceship movement speed
let speed = 6;

// Ignore small joystick movements
let deadZone = 40;

// Store the stars, bullets and asteroids
let stars = [];
let bullets = [];
let asteroids = [];

// Store the player's score
let score = 0;

// Store the player's remaining lives
let lives = 3;

// Track whether the player is shooting
let shooting = false;

// Track whether the game has started
let gameStarted = false;

// Track whether the game is over
let gameOver = false;

// Run once when the webpage starts
function setup() {
    // Set up serial communication
    setupSerial();

    // Create the game canvas
    createCanvas(windowWidth, windowHeight);

    // Set the spaceship's starting position
    shipX = width / 2;
    shipY = height - 100;

    // Set the text font
    textFont("system-ui");

    // Center the text
    textAlign(CENTER, CENTER);

    // Create 100 stars
    for (let i = 0; i < 100; i++) {
        // Add a star with a random position, size and speed
        stars.push({
            x: random(width),
            y: random(height),
            size: random(1, 4),
            speed: random(1, 4)
        });
    }
}

// Continuously update the game
function draw() {
    // Set the background color
    background(10, 15, 35);

    // Draw the moving stars
    drawStars();

    // Check if Arduino is connected
    if (!checkPort()) {
        // Set the text color
        fill(255);

        // Set the text size
        textSize(24);

        // Display connection instructions
        text("Connect Arduino to play", width / 2, height / 2);

        // Stop updating the game
        return;
    }

    // Read the joystick and button
    readArduino();

    // Display the joystick readings
    drawSensorValues();

    // Display the start screen
    if (!gameStarted) {
        // Set the text color
        fill(255);

        // Set the title size
        textSize(40);

        // Display the game title
        text("SPACE ADVENTURE", width / 2, height / 2 - 60);

        // Set the instruction size
        textSize(20);

        // Display the starting instructions
        text("Press SPACE to start", width / 2, height / 2);

        // Display the movement instructions
        text("Joystick: Move left and right",
             width / 2, height / 2 + 40);

        // Display the shooting instructions
        text("SPACE: Shoot", width / 2, height / 2 + 70);

        // Wait until the player starts
        return;
    }

    // Check whether the game has ended
    if (gameOver) {
        // Set the text color
        fill(255, 80, 80);

        // Set the title size
        textSize(45);

        // Display the game over message
        text("GAME OVER", width / 2, height / 2 - 60);

        // Set the text color to white
        fill(255);

        // Set the text size
        textSize(24);

        // Display the final score
        text("Final Score: " + score, width / 2, height / 2);

        // Display the restart instructions
        text("Press SPACE to restart",
             width / 2, height / 2 + 50);

        // Stop updating the game
        return;
    }

    // Update the spaceship position
    moveShip();

    // Draw the spaceship
    drawShip();

    // Create a bullet every 10 frames while shooting
    if (shooting && frameCount % 10 === 0) {
        // Add a bullet at the spaceship's position
        bullets.push({
            x: shipX,
            y: shipY - 30
        });
    }

    // Update and draw the bullets
    updateBullets();

    // Create an asteroid every 60 frames
    if (frameCount % 60 === 0) {
        // Add a new asteroid
        asteroids.push({
            x: random(30, width - 30),
            y: -30,
            size: random(30, 60),
            speed: random(2, 4)
        });
    }

    // Update and draw the asteroids
    updateAsteroids();

    // Check for collisions
    checkCollisions();

    // Display the score and lives
    drawInterface();
}

// Read data from Arduino
function readArduino() {
    // Read one line from the serial port
    let str = port.readUntil("\n");

    // Check if a message was received
    if (str.length > 0) {
        // Separate the joystick and button values
        let values = str.trim().split(",");

        // Check if two values were received
        if (values.length === 2) {
            // Convert the joystick reading to a number
            let newX = Number(values[0]);

            // Convert the button reading to a number
            let newButton = Number(values[1]);

            // Check whether the joystick reading is valid
            if (values[0].trim() !== "" &&
                Number.isFinite(newX) &&
                newX >= 0 && newX <= 1023) {

                // Save the joystick reading
                joystickX = newX;

                // Calibrate the joystick when first connected
                if (!calibrated) {
                    // Save the resting joystick position
                    centerX = joystickX;

                    // Finish calibration
                    calibrated = true;
                }
            }

            // Check whether the button reading is valid
            if (values[1].trim() !== "" &&
                (newButton === 0 || newButton === 1)) {

                // Save the button reading
                buttonValue = newButton;

                // Check if the joystick button was just pressed
                if (buttonValue === 0 && lastButton === 1) {
                    // Allow the joystick button to restart after game over
                    if (gameOver) {
                        resetGame();
                    }
                }

                // Save the button state for the next reading
                lastButton = buttonValue;
            }
        }
    }
}

// Move the spaceship horizontally
function moveShip() {
    // Check whether calibration is finished
    if (calibrated) {
        // Calculate the distance from the joystick center
        let movement = joystickX - centerX;

        // Ignore small joystick movements
        if (abs(movement) > deadZone) {
            // Move the spaceship left or right
            shipX += movement / 512 * speed;
        }
    }

    // Keep the spaceship inside the screen
    shipX = constrain(shipX, 30, width - 30);

    // Keep the spaceship near the bottom
    shipY = height - 100;
}

// Draw the scrolling star background
function drawStars() {
    // Remove outlines
    noStroke();

    // Go through every star
    for (let star of stars) {
        // Set the star color
        fill(200, 220, 255);

        // Draw the star
        circle(star.x, star.y, star.size);

        // Move the star downward
        star.y += star.speed;

        // Check if the star has left the screen
        if (star.y > height) {
            // Move the star back to the top
            star.y = 0;

            // Give the star a new horizontal position
            star.x = random(width);
        }
    }
}

// Draw the spaceship
function drawShip() {
    // Remove outlines
    noStroke();

    // Set the spaceship body color
    fill(180, 210, 255);

    // Draw the spaceship body
    triangle(shipX, shipY - 30,
             shipX - 25, shipY + 20,
             shipX + 25, shipY + 20);

    // Set the cockpit color
    fill(60, 130, 220);

    // Draw the cockpit
    ellipse(shipX, shipY, 12, 22);

    // Set the engine flame color
    fill(255, 150, 50);

    // Draw the engine flame
    triangle(shipX - 8, shipY + 20,
             shipX + 8, shipY + 20,
             shipX, shipY + random(30, 45));
}

// Update and draw bullets
function updateBullets() {
    // Loop backward through all bullets
    for (let i = bullets.length - 1; i >= 0; i--) {
        // Get the current bullet
        let bullet = bullets[i];

        // Move the bullet upward
        bullet.y -= 10;

        // Set the bullet color
        fill(255, 60, 60);

        // Remove outlines
        noStroke();

        // Draw the bullet
        rect(bullet.x - 2, bullet.y, 4, 18);

        // Check if the bullet has left the screen
        if (bullet.y < -20) {
            // Remove the bullet
            bullets.splice(i, 1);
        }
    }
}

// Update and draw asteroids
function updateAsteroids() {
    // Loop backward through all asteroids
    for (let i = asteroids.length - 1; i >= 0; i--) {
        // Get the current asteroid
        let asteroid = asteroids[i];

        // Move the asteroid downward
        asteroid.y += asteroid.speed;

        // Set the asteroid color
        fill(130, 120, 140);

        // Remove outlines
        noStroke();

        // Draw the asteroid
        circle(asteroid.x, asteroid.y, asteroid.size);

        // Set the crater color
        fill(85, 80, 100);

        // Draw a crater
        circle(asteroid.x - 5, asteroid.y - 5,
               asteroid.size / 4);

        // Check if the asteroid has left the screen
        if (asteroid.y > height + 60) {
            // Remove the asteroid
            asteroids.splice(i, 1);
        }
    }
}

// Check for collisions
function checkCollisions() {
    // Loop backward through all asteroids
    for (let i = asteroids.length - 1; i >= 0; i--) {
        // Get the current asteroid
        let asteroid = asteroids[i];

        // Track whether the asteroid was destroyed
        let destroyed = false;

        // Loop backward through all bullets
        for (let j = bullets.length - 1; j >= 0; j--) {
            // Get the current bullet
            let bullet = bullets[j];

            // Calculate the distance between bullet and asteroid
            let distance = dist(
                bullet.x, bullet.y,
                asteroid.x, asteroid.y
            );

            // Check if the bullet hits the asteroid
            if (distance < asteroid.size / 2 + 4) {
                // Remove the asteroid
                asteroids.splice(i, 1);

                // Remove the bullet
                bullets.splice(j, 1);

                // Increase the score
                score += 10;

                // Mark the asteroid as destroyed
                destroyed = true;

                // Stop checking bullets
                break;
            }
        }

        // Skip destroyed asteroids
        if (destroyed) continue;

        // Calculate the distance between asteroid and spaceship
        let shipDistance = dist(
            shipX, shipY,
            asteroid.x, asteroid.y
        );

        // Check if the asteroid hits the spaceship
        if (shipDistance < asteroid.size / 2 + 20) {
            // Remove the asteroid
            asteroids.splice(i, 1);

            // Remove one life
            lives--;

            // Check if the player has no lives left
            if (lives <= 0) {
                // End the game
                gameOver = true;

                // Stop shooting and turn off the LED
                stopShooting();

                // Stop checking collisions
                return;
            }
        }
    }
}

// Display the game information
function drawInterface() {
    // Set the text color
    fill(255);

    // Set the title size
    textSize(28);

    // Display the game title
    text("SPACE ADVENTURE", width / 2, 35);

    // Set the information text size
    textSize(20);

    // Display the current score
    text("Score: " + score, 100, 70);

    // Display the remaining lives
    text("Lives: " + lives, width - 100, 70);

    // Set the instruction text size
    textSize(16);

    // Display the game instructions
    text("Joystick: Move | SPACE: Shoot",
         width / 2, height - 25);
}

// Display the Arduino sensor readings
function drawSensorValues() {
    // Set the text color
    fill(180);

    // Set the text size
    textSize(14);

    // Display the current joystick reading
    text("Joystick X: " + joystickX, 100, 100);

    // Display the calibrated center
    text("Center X: " + centerX, 100, 120);

    // Display the button state
    text("Button: " + buttonValue, 100, 140);
}

// Start or restart the game
function resetGame() {
    // Reset the score
    score = 0;

    // Reset the lives
    lives = 3;

    // Remove all bullets
    bullets = [];

    // Remove all asteroids
    asteroids = [];

    // Reset the spaceship position
    shipX = width / 2;

    // Start the game
    gameStarted = true;

    // Reset the game over state
    gameOver = false;

    // Stop shooting and turn off the LED
    stopShooting();
}

// Run when a keyboard key is pressed
function keyPressed(event) {
    // Check if the spacebar is pressed
    if (keyCode === 32) {
        // Ignore repeated keyboard events
        if (event && event.repeat) return false;

        // Check if Arduino is connected
        if (port.opened()) {
            // Start or restart the game
            if (!gameStarted || gameOver) {
                // Reset the game
                resetGame();
            } else if (!shooting) {
                // Activate shooting
                shooting = true;

                // Create the first bullet immediately
                bullets.push({
                    x: shipX,
                    y: shipY - 30
                });

                // Turn on the physical LED
                port.write([255]);
            }
        }

        // Prevent the browser from scrolling
        return false;
    }
}

// Run when a keyboard key is released
function keyReleased() {
    // Check if the spacebar is released
    if (keyCode === 32) {
        // Stop shooting and turn off the LED
        stopShooting();

        // Prevent the default browser action
        return false;
    }
}

// Stop shooting
function stopShooting() {
    // Reset the shooting state
    shooting = false;

    // Check if Arduino is connected
    if (port && port.opened()) {
        // Turn off the physical LED
        port.write([0]);
    }
}

// Stop shooting when the browser loses focus
window.addEventListener("blur", stopShooting);

// Set up WebSerial communication
function setupSerial() {
    // Create a serial port
    port = createSerial();

    // Find previously connected ports
    let usedPorts = usedSerialPorts();

    // Check if a previous port is available
    if (usedPorts.length > 0) {
        // Open the previously connected port
        port.open(usedPorts[0], BAUD_RATE);
    }

    // Create the connection button
    connectBtn = createButton("Connect to Arduino");

    // Position the connection button
    connectBtn.position(5, 5);

    // Connect the button to its function
    connectBtn.mouseClicked(onConnectButtonClicked);
}

// Check the serial connection
function checkPort() {
    // Check if Arduino is disconnected
    if (!port.opened()) {
        // Update the connection button
        connectBtn.html("Connect to Arduino");

        // Reset calibration
        calibrated = false;

        // Reset the shooting state
        shooting = false;

        // Reset the previous button state
        lastButton = 1;

        // Return the disconnected status
        return false;
    }

    // Update the connection button
    connectBtn.html("Disconnect");

    // Return the connected status
    return true;
}

// Connect or disconnect Arduino
function onConnectButtonClicked() {
    // Check if Arduino is disconnected
    if (!port.opened()) {
        // Reset calibration
        calibrated = false;

        // Open the serial port
        port.open(BAUD_RATE);
    } else {
        // Turn off the LED
        stopShooting();

        // Close the serial port
        port.close();
    }
}