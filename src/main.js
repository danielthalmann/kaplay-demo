import kaplay from "kaplay";
import "kaplay/global"; // uncomment if you want to use without the  prefix

const FLOOR_HEIGHT = 48;
const JUMP_FORCE = 800;
const SPEED = 480;

// initialize context
kaplay();

// load assets
loadSprite("bean", "sprites/bean.png");
loadSprite("grass", "sprites/grass.png");
loadSprite("coin", "sprites/coin.png");

scene("game", () => {



    const level = addLevel([
        // Design the level layout with symbols
        "=         @    $$       =",
        "=         ???  ==       =",
        "=                       =",
        "=                       =",        
        "=         =======       =",
        "=                       =",
        "=                       =",
        "====                    =",
        "=                       =",
        "=                       =",
        "=                       =",
        "=                ========",
    ], {
        // The size of each grid
        tileWidth: 64,
        tileHeight: 64,
        // The position of the top left block
        pos: vec2(0, 0),
        // Define what each symbol means (in components)
        tiles: {
            "@": () => [
                sprite("bean"),
                area(),
                body(),
                anchor("bot"),
                "player",
            ],
            "=": () => [
                sprite("grass"),
                area(),
                body({ isStatic: true }),
                anchor("bot"),
            ],
            "?": () => [
                sprite("grass"),
                area(),
                body({ isStatic: true }),
                anchor("bot"),
                "cool"
            ],            
            "$": () => [
                sprite("coin"),
                area({ isSensor: true }),
                anchor("bot"),
                "coin",
            ]
        },
    });


    setBackground(Color.fromHex("#00a675"));

    // define gravity
    setGravity(1600);

    const player = level.get("player")[0];
    let speed = 0;
    let speedDest = 0;

    onKeyDown("left", () => {
        speedDest = -SPEED;
    });
    onKeyRelease("left", () => {
        speedDest = 0;
    });


    onKeyDown("right", () => {
        speedDest = SPEED;
    });
    onKeyRelease("right", () => {
        speedDest = 0;
    });


    player.onUpdate(() => {
        speed = lerp(speed, speedDest, 0.05);
        if (speed > 0) {
            player.flipX = false;
        }else {
            player.flipX = true;
        }
        player.move(speed, 0);
    })    

    /*
    // add a game object to screen
    const player = add([
        // list of components
        sprite("bean"),
        pos(80, 40),
        area(),
        body(),
    ]);
*/

    // floor
    add([
        rect(width(), FLOOR_HEIGHT),
        outline(4),
        pos(0, height()),
        anchor("botleft"),
        area(),
        body({ isStatic: true }),
        color(127, 200, 255),
    ]);
    

    function jump() {
        if (player.isGrounded()) {
            player.jump(JUMP_FORCE);
        }
    }

    player.onUpdate(() => {
        let  cp = getCamPos();
        camPos(cp.lerp(player.pos, 0.05));
    })    

    // jump when user press space
    onKeyPress("space", jump);
    // onMousePress(jump);

    function spawnTree() {
        // add tree obj
        add([
            rect(48, rand(32, 96)),
            area(),
            body({isStatic: true}),
            outline(4),
            pos(width(), height() - FLOOR_HEIGHT),
            anchor("botleft"),
            color(255, 180, 255),
            move(LEFT, SPEED),
            "tree",
        ]);
        // wait a random amount of time to spawn next tree
        wait(rand(0.5, 1.5), spawnTree);
    }

    // start spawning trees
    spawnTree();

    player.onCollide("cool", (obj, col) => {
        
        if (player.pos.y > obj.pos.y) {
            waveObj(obj);
            /*
            console.log(col);
            
            obj.use(move(UP, 30));
            wait(3, () => {
                obj.unuse('move');
            });
            */
        }
    });

    let wave = [];

    const waveObj = (obj) => {
        wave.push({
            gameobj: obj,
            sin: 0,
            endangle: 0 + 180,
            step: 5,
            start: obj.pos.y,
            multi: -30
        });
    }


    // lose if player collides with any game obj with tag "tree"
    player.onCollide("tree", (obj, col) => {
        console.log(obj);
        obj.unuse('move');
        obj.use(move(UP, SPEED));

        wait(5, () => {
            go("lose", score);
        });

        // go to "lose" scene and pass the score
        burp();
        addKaboom(player.pos);

    });

    // keep track of score
    let score = 0;

    const scoreLabel = add([text(score), pos(24, 24)]);

    // increment score every frame
    onUpdate(() => {
        score++;
        scoreLabel.text = score;
        let cpos = getCamPos();
        scoreLabel.pos = new Vec2(cpos.x - (width() /2) + 24, cpos.y - (height() /2) + 24);

        wave.forEach((waveObj) => {
            waveObj.gameobj.pos.y = waveObj.start + (waveObj.multi * Math.sin(waveObj.sin * Math.PI / 180));
            waveObj.sin += waveObj.step;
            if(waveObj.sin > waveObj.endangle) {
                waveObj.gameobj.pos.y = waveObj.start;
                let idx = wave.findIndex((element) => element.gameobj === waveObj.gameobj);
                console.log(idx);
                wave.splice(idx, 1);
            }
        });
        
    });

    let lrp = 0.01;

    // increment score every frame
    onUpdate(() => {
        setBackground(Color.fromHex("#00a675")
            .lerp(Color.fromHex("#a67500"), lrp));
            if(lrp < 1.0){
                lrp = lrp + 0.001;
            }
    });

    let particleEmitter = add([
        pos(center()),
        particles(
            {
                max: 20,
                speed: [50, 50],
                lifeTime: [1, 2],
            },
            {
                direction: 0,
                spread: 45,
            },
        ),
    ]);

});

scene("lose", (score) => {
    add([text("Game Over"), pos(center()), anchor("center")]);

    // display score
    add([
        text(score),
        pos(width() / 2, height() / 2 + 80),
        scale(2),
        anchor("center"),
    ]);

    // go back to game when space is pressed
    onKeyPress("space", () => go("game"));
    //onMousePress(() => go("game"));
});

scene("main", () => {
    add([text("Game"), pos(center()), anchor("center")]);
    // display score
    add([
        text("press space to start game"),
        pos(width() / 2, height() / 2 + 80),
        scale(2),
        anchor("center"),
    ]);

    // go back to game when space is pressed
    onKeyPress("space", () => go("game"));
    //onMousePress(() => go("game"));
});



go("main");