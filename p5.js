const sketch = (p) => {

    let winWidth = 400;
    let winHeight = 300;
    let krok = 40;

    let shipX;
    let shipY;
    let shipSize = 20;

    let asteroids = [];
    let stars = [];
    let asteroidTypes = [];

    let score = 0;
    let gameOver = false;

    let gameStarted = false;
    let gamePaused = false;

    let asteroidSpawnRate = 60;

    p.setup = () => {
        let cnv = p.createCanvas(winWidth, winHeight);

        let containerWidth = p.select("#p5-container").elt.clientWidth;
        let newWidth = Math.min(400, containerWidth);

        p.resizeCanvas(newWidth, newWidth * 0.75);

        cnv.parent("#p5-container");
        cnv.style("border-radius", "1em");
        cnv.style("border", "2px solid rgb(62, 104, 90)")
        cnv.style("display", "block");

        let gameBoyEmulator = p.createDiv();
        gameBoyEmulator.id("Starships");
        gameBoyEmulator.parent("#p5-container")

        let gameContainer = p.createDiv();
        gameContainer.id("game-container");
        gameContainer.parent("#p5-container")

        let scoreContainer = p.createDiv("Score: ");
        scoreContainer.id("score-container");
        scoreContainer.parent("#p5-container")

        let scoreSpan = p.createP("0");
        scoreSpan.id("score");
        scoreSpan.parent("#p5-container")

        let gameBoyText = p.createDiv("GameBoy");
        gameBoyText.id("game-boy-text");
        gameBoyText.parent("#p5-container")

        let buttonContainer = p.createDiv();
        buttonContainer.id("button-container");
        buttonContainer.parent("#p5-container")

        let arrowButtons = p.createDiv();
        arrowButtons.id("arrow-buttons");
        arrowButtons.parent("#p5-container")

        let leftRightButtons = p.createDiv();
        leftRightButtons.id("leftRightButton");
        leftRightButtons.parent("#p5-container")

        let actionButtons = p.createDiv();
        actionButtons.id("action-buttons");
        actionButtons.parent("#p5-container")

        gameBoyEmulator.child(gameContainer);
        gameBoyEmulator.child(gameBoyText);
        gameBoyEmulator.child(buttonContainer);

        scoreContainer.child(scoreSpan);
        
        gameContainer.child(scoreContainer);
        gameContainer.child(cnv);
        gameContainer.style("position", "relative");

        buttonContainer.child(arrowButtons);
        buttonContainer.child(actionButtons);

        arrowButtons.child(leftRightButtons);

        let upButton = p.createButton("▲");
        upButton.parent(arrowButtons);
        upButton.mousePressed(goUp);
        upButton.addClass("game-button");
        upButton.addClass("direction-button");

        leftRightButtons.parent(arrowButtons);
        leftRightButtons.style("display", "flex");
        leftRightButtons.style("gap", "40px");

        let leftButton = p.createButton("◀");
        leftButton.parent(leftRightButtons);
        leftButton.mousePressed(goLeft);
        leftButton.addClass("game-button");
        leftButton.addClass("direction-button");

        let rightButton = p.createButton("▶");
        rightButton.parent(leftRightButtons);
        rightButton.mousePressed(goRight);
        rightButton.addClass("game-button");
        rightButton.addClass("direction-button");

        let downButton = p.createButton("▼");
        downButton.parent(arrowButtons);
        downButton.mousePressed(goDown);
        downButton.addClass("game-button");
        downButton.addClass("direction-button");

        let startButton = p.createButton("START");
        startButton.parent(actionButtons);
        startButton.mousePressed(startGame);
        startButton.addClass("game-button");
        startButton.addClass("action-button");

        let stopButton = p.createButton("STOP");
        stopButton.parent(actionButtons);
        stopButton.mousePressed(pauseGame);
        stopButton.addClass("game-button");
        stopButton.addClass("action-button");

        gameBoyEmulator.style("background-color", "#161b19");
        gameBoyEmulator.style("border", "2px solid rgb(62, 104, 90)");
        gameBoyEmulator.style("border-radius", "1em");
        gameBoyEmulator.style("padding", "20px");
        
        buttonContainer.style("display", "flex");
        buttonContainer.style("flex-direction", "column");
        buttonContainer.style("align-items", "center");
        buttonContainer.style("justify-content", "center");
        buttonContainer.style("gap", "20px");
        buttonContainer.style("margin-top", "20px");

        arrowButtons.style("display", "flex");
        arrowButtons.style("flex-direction", "column");
        arrowButtons.style("align-items", "center");
        arrowButtons.style("gap", "5px");

        actionButtons.style("display", "flex");
        actionButtons.style("flex-direction", "row");
        actionButtons.style("justify-content", "center");
        actionButtons.style("gap", "20px");
        actionButtons.style("order", "-1");

        scoreContainer.style("display", "grid");
        scoreContainer.style("grid-template-columns", "auto auto");
        scoreContainer.style("align-items", "center");
        scoreContainer.style("justify-content", "center");
        scoreContainer.style("column-gap", "8px");
        scoreContainer.style("position", "absolute");
        scoreContainer.style("top", "-1px"); 
        scoreContainer.style("margin-left", "80px");
        scoreContainer.style("z-index", "100")
        scoreContainer.style("background-color", "#161b19");
        scoreContainer.style("padding-top", "10px");
        scoreContainer.style("padding-left", "100px");
        scoreContainer.style("padding-right", "100px");
        scoreContainer.style("padding-bottom", "10px");
        scoreContainer.style("border-radius", "0.3em 0.3em 1em 1em");
        scoreContainer.style("border", "2px solid rgb(62, 104, 90)")
        scoreContainer.style("border-top", "none")
        scoreContainer.style("box-shadow", "0 10px 25px rgba(0, 0, 0, 0.2)");
        scoreContainer.style("margin-bottom", "10px");

        scoreSpan.style("margin", "0")
        scoreSpan.style("margin-bottom", "0");

        gameBoyText.style("justify-self", "center");
        gameBoyText.style("font-size", "25px");
        gameBoyText.style("background-color", "#161b19");
        gameBoyText.style("padding", "5px");
        gameBoyText.style("padding-top", "10px")
        gameBoyText.style("border-radius", "0.5em");

        shipX = p.width / 2;
        shipY = p.height - 40;


        for (let i = 0; i < 100; i++) {
            stars.push({
                x: p.random(p.width),
                y: p.random(p.height),
                speed: p.random(1, 4)
            });
    }
    };

    p.preload = () => {
    asteroidTypes = p.loadJSON("asteroids.json");
    };

    function drawShip() {
        p.fill("#253a33");
        p.stroke("rgb(62, 104, 90)");

        p.triangle(
            shipX, shipY - shipSize,
            shipX - shipSize, shipY + shipSize,
            shipX + shipSize, shipY + shipSize
        );
    }

    function goUp() {
        if (!canControlShip()) return;

        shipY -= krok;
        shipY = p.constrain(shipY, shipSize, p.height - shipSize);
    }

    function goDown() {
        if (!canControlShip()) return;

        shipY += krok;
        shipY = p.constrain(shipY, shipSize, p.height - shipSize);
    }

    function goLeft() {
        if (!canControlShip()) return;

        shipX -= krok;
        shipX = p.constrain(shipX, shipSize, p.width - shipSize);
    }

    function goRight() {
        if (!canControlShip()) return;

        shipX += krok;
        shipX = p.constrain(shipX, shipSize, p.width - shipSize);
    }

    function canControlShip() {
        return gameStarted && !gamePaused && !gameOver;
    }

    p.keyPressed = () => {

        if (p.keyCode === p.UP_ARROW) {
            goUp();
        }
        if (p.keyCode === p.DOWN_ARROW) {
            goDown();
        }
        if (p.keyCode === p.LEFT_ARROW) {
            goLeft();
        }
        if (p.keyCode === p.RIGHT_ARROW) {
            goRight();
        }
    }

    function spawnAsteroids() {

        let type = p.random(Object.values(asteroidTypes));

        let asteroid = {
            x: p.random(20, p.width - 20),
            y: -20,
            size: type.size,
            speed: type.speed,
            color: type.color
        };

        asteroids.push(asteroid);
    }

    function drawAsteroids() {
        for (let asteroid of asteroids) {
            asteroid.y += asteroid.speed;

            p.fill(asteroid.color);
            p.stroke("#253a33");

            p.circle(
                asteroid.x,
                asteroid.y,
                asteroid.size * 2
            );
        }
    }

    function removeAsteroids() {
        for (let i = asteroids.length - 1; i >= 0; i--) {
            if (asteroids[i].y > p.height + asteroids[i].size) {
                asteroids.splice(i, 1);

                score++;
                updateScore();
            }
        }
    }

    function checkCollisions() {
        for (let asteroid of asteroids) {
            let distance = p.dist(
                shipX,
                shipY,
                asteroid.x,
                asteroid.y
            );

            if (distance < shipSize + asteroid.size) {
                gameOver = true;
            }
        }
    }

    function drawStars() {
        for (let star of stars) {
            p.stroke(255);
            p.point(star.x, star.y);

            star.y += star.speed;

            if (star.y > p.height) {
                star.y = 0;
                star.x = p.random(p.width);
            }
        }
    }

    function updateScore() {
        p.select("#score").html(score);
    }

    function resetShip() {
        shipX = p.width / 2;
        shipY = p.height - 40;
    }

    function startGame() {
        if (gameOver) {
            resetGame();
        }

        gameStarted = true;
        gamePaused = false;
    }

    function pauseGame() {
        if (gameStarted && !gameOver) {
            gamePaused = true;
        }
    }

    function resetGame() {
        score = 0;

        asteroids = [];

        gameOver = false;
        gameStarted = false;
        gamePaused = false;

        resetShip();
        updateScore();
    }


    function displayStartMessage() {
        p.textSize(25);
        p.textAlign(p.CENTER);
        p.fill("rgb(62, 104, 90)");
        p.text('Press START', p.width / 2, p.height / 2);
    }

    function displayPausedMessage() {
        p.textSize(25);
        p.textAlign(p.CENTER);
        p.fill(255);
        p.noStroke();

        p.text("PAUSED", p.width / 2, p.height / 2);
    }

    function displayEndMessage() {
        p.textSize(40);
        p.textAlign(p.CENTER);
        p.fill("rgb(62, 104, 90)");
        p.text('Game Over', p.width / 2,p.height / 2);
        p.textSize(14);
        p.text('Press START to restart', p.width / 2, p.height / 2 + 50);
    }

    p.windowResized = () => {
        let container = p.select("#p5-container");

        let newWidth = Math.min(400, container.elt.clientWidth);

        p.resizeCanvas(newWidth, newWidth * 0.75);

        shipX = p.width / 2;
        shipY = p.height - 40;

        for (let star of stars) {
            star.x = p.random(p.width);
            star.y = p.random(p.height);
        }
    };

    p.draw = () => {
        p.background("black");
        drawStars();

        if (!gameStarted) {
            displayStartMessage();
            return;
        }

        if (gamePaused) {
            displayPausedMessage();
            return;
        }

        if (gameOver) {
            displayEndMessage();
            return;
        }

        drawShip();

        if (p.frameCount % asteroidSpawnRate === 0) {
            spawnAsteroids();
        }
        drawAsteroids();

        checkCollisions();
        removeAsteroids();
    };



};

new p5(sketch);