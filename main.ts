// The Adventures of DBM (Dog-Boy-Man)
// DBM runs through the house catching golden labs before bedtime.
// Move: arrows    Bark: hold A    Menus: up / down and A

namespace SpriteKind {
    export const Lab = SpriteKind.create()
    export const Bark = SpriteKind.create()
    export const Furniture = SpriteKind.create()
    export const Treat = SpriteKind.create()
    export const Drop = SpriteKind.create()
    export const Follower = SpriteKind.create()
}

// ---- Things to tweak ----

const DOG_SPEED = 85
const SCROLL_SPEED = 55          // how fast the house goes by
const LAB_SPEED = 44
const BARK_SPEED = 170
const BARK_DELAY = 0.45          // seconds between barks
const WAVES_PER_ROOM = 5
const WAVE_GAP = 3.8             // seconds between groups of labs
const FIRST_GOAL = 0.5           // share of the labs you must catch in room 1...
const GOAL_STEP = 0.05           // ...and how much that grows each room
const ZOOMIES_BOOST = 1.5
const ZOOMIES_TIME = 3
const DROP_TIME = 5              // how long the bubble power-ups last
const MAX_FOLLOWERS = 5

enum Mode { Home, Playing, Leaving, Choosing, Ended }
enum DropType { Triple, Magnet, Squeaky }

class Wave {
    caught = 0
    y = 74
    constructor(public pattern: rooms.Pattern, public size: number) { }
}

class Lab {
    sprite: Sprite
    age: number
    pullX = 0
    pullY = 0
    calmUntil = 0
    constructor(public wave: Wave, public index: number, public barksNeeded: number) {
        // Vees arrive together, everyone else in single file.
        this.age = wave.pattern == rooms.Pattern.Vee || wave.pattern == rooms.Pattern.Hover ? 0 : -0.4 * index
        this.sprite = sprites.create(art.labLeft[0], SpriteKind.Lab)
        this.sprite.setPosition(190, wave.y)
    }
}

// ---- State ----

let mode = Mode.Home
let modeAge = 0                  // seconds since the mode changed
let cursor = 0
let options: Power[] = []

let roomNumber = 0
let clock = 0                    // seconds spent in this room
let scroll = 0
let doorX = 200
let waves: Wave[] = []
let wavesSent = 0
let labs: Lab[] = []
let labsInRoom = 0
let goal = 0
let caught = 0
let caughtThisRun = 0
let treatsThisRun = 0
let secondWinds = 0
let won = false

let nextBark = 0
let nextFurniture = 0
let nextTreat = 0
let zoomiesUntil = 0
let tripleUntil = 0
let magnetUntil = 0
let safeUntil = 0
let dizzyUntil = 0
let pillows = 0
let message = ""
let messageUntil = 0

const dog = sprites.create(art.dog[0], SpriteKind.Player)
dog.z = 10
let followers: Sprite[] = []
let trail: number[] = []         // DBM's recent heights, newest first
let barkImage = art.barkWave(11)

powers.load()
goHome()

// ---- Changing modes ----

function setMode(next: Mode) {
    mode = next
    modeAge = 0
    cursor = 0
    if (next != Mode.Playing) controller.moveSprite(dog, 0, 0)
    dog.setVelocity(0, 0)
}

function goHome() {
    clearRoom()
    showFollowers(0)
    roomNumber = 0
    dog.setPosition(24, 100)
    setMode(Mode.Home)
}

function startRun() {
    powers.resetRun()
    for (let i = 0; i < powers.headStart.level; i++) powers.choices(1)[0].level++
    secondWinds = powers.secondWind.level
    caughtThisRun = 0
    treatsThisRun = 0
    dog.setPosition(30, 74)
    startRoom(0)
}

function clearRoom() {
    for (const kind of [SpriteKind.Lab, SpriteKind.Bark, SpriteKind.Furniture, SpriteKind.Treat, SpriteKind.Drop]) {
        for (const sprite of sprites.allOfKind(kind)) sprite.destroy()
    }
    labs = []
}

function startRoom(which: number) {
    clearRoom()
    roomNumber = which
    rooms.paint(rooms.all[which])
    clock = 0
    doorX = 200
    wavesSent = 0
    caught = 0
    nextBark = 0
    nextFurniture = 3
    nextTreat = 2
    zoomiesUntil = 0
    tripleUntil = 0
    magnetUntil = 0
    safeUntil = 0
    dizzyUntil = 0
    pillows = powers.pillow.level
    barkImage = art.barkWave(11 + 6 * powers.bigBark.level)
    showFollowers(0)

    waves = []
    labsInRoom = 0
    for (let i = 0; i < WAVES_PER_ROOM; i++) {
        // The first room sticks to the two easiest formations for its first waves.
        const pattern = which == 0 && i < 2 ? i : randint(0, rooms.PATTERNS - 1)
        const wave = new Wave(pattern, randint(3, 4) + Math.idiv(which, 3))
        waves.push(wave)
        labsInRoom += wave.size
    }
    const share = Math.min(0.85, FIRST_GOAL + GOAL_STEP * which + 0.03 * (powers.night - 1))
    goal = Math.ceil(labsInRoom * share)
    say("CATCH " + goal + " LABS!", 2.5)
    setMode(Mode.Playing)
}

function finishRoom() {
    caughtThisRun += caught
    // Every lab past the goal is worth a bonus treat.
    earnTreats(Math.max(0, caught - goal))
    const passed = caught >= goal
    if (!passed && secondWinds == 0) {
        endRun(false)
    } else if (roomNumber == rooms.all.length - 1) {
        if (!passed) secondWinds--
        endRun(true)
    } else {
        if (!passed) secondWinds--
        options = powers.choices(3)
        setMode(Mode.Choosing)
        say(passed ? "ROOM CLEAR!" : "SECOND WIND!", 0)
        powers.save()
    }
}

function endRun(success: boolean) {
    won = success
    if (won) {
        earnTreats(10)
        powers.nextNight()
    }
    powers.save()
    clearRoom()
    setMode(Mode.Ended)
    music.play(music.melodyPlayable(won ? music.powerUp : music.wawawawaa), music.PlaybackMode.InBackground)
}

// ---- Small helpers ----

function say(text: string, seconds: number) {
    message = text
    messageUntil = clock + seconds
}

function earnTreats(count: number) {
    powers.addTreats(count)
    treatsThisRun += count
}

// The labs you've caught run along behind DBM.
function showFollowers(count: number) {
    count = Math.min(count, MAX_FOLLOWERS)
    while (followers.length > count) followers.pop().destroy()
    while (followers.length < count) {
        const follower = sprites.create(art.labRight[0], SpriteKind.Follower)
        follower.z = 9 - followers.length
        follower.setPosition(-20, dog.y)
        followers.push(follower)
    }
}

function speedLabs(): number {
    return LAB_SPEED * (1 + 0.06 * roomNumber + 0.05 * (powers.night - 1))
}

function catchLab(lab: Lab) {
    if (labs.indexOf(lab) < 0) return
    labs.removeElement(lab)
    lab.sprite.destroy(effects.hearts, 200)
    caught++
    showFollowers(caught)
    music.play(music.melodyPlayable(music.baDing), music.PlaybackMode.InBackground)

    // Catch a whole group and it leaves a power-up behind.
    lab.wave.caught++
    if (lab.wave.caught == lab.wave.size) dropBubble(lab.sprite.x)
}

function labFor(sprite: Sprite): Lab {
    return labs.find(lab => lab.sprite == sprite)
}

function dropBubble(x: number) {
    const type = randint(0, 2)
    const drop = sprites.create([art.bubble("3", 2), art.bubble("M", 14), art.bubble("!", 6)][type], SpriteKind.Drop)
    drop.data = type
    drop.setPosition(Math.max(100, x), awayFromDog(24))
    drop.vx = -30
}

// ---- Barking ----

function barkFrom(x: number, y: number) {
    const count = 1 + powers.wideBark.level + (clock < tripleUntil ? 2 : 0)
    for (let i = 0; i < count; i++) {
        const bark = sprites.create(barkImage, SpriteKind.Bark)
        bark.setPosition(x, y)
        // Extra barks fan out.
        bark.setVelocity(BARK_SPEED, (i - (count - 1) / 2) * 45)
    }
}

function updateBark() {
    if (!controller.A.isPressed() || clock < nextBark || clock < dizzyUntil) return
    nextBark = clock + BARK_DELAY * Math.pow(0.8, powers.quickBark.level) * Math.pow(0.9, powers.lungs.level)
    barkFrom(dog.right, dog.y - 2)
    // Buddies bark from just below and just above DBM.
    for (let i = 0; i < powers.buddy.level; i++) barkFrom(dog.x, dog.y + (i == 0 ? 18 : -18))
    music.play(music.createSoundEffect(WaveShape.Sawtooth, 420, 140, 120, 0, 110,
        SoundExpressionEffect.None, InterpolationCurve.Curve), music.PlaybackMode.InBackground)
}

// ---- Bumping into things ----

sprites.onOverlap(SpriteKind.Bark, SpriteKind.Lab, (bark, sprite) => {
    const lab = labFor(sprite)
    if (!lab || clock < lab.calmUntil) return
    lab.barksNeeded--
    lab.calmUntil = clock + 0.25
    if (lab.barksNeeded <= 0) catchLab(lab)
    if (powers.longBark.level == 0) bark.destroy()
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Lab, (player, sprite) => {
    const lab = labFor(sprite)
    if (lab) catchLab(lab)
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Treat, (player, treat) => {
    treat.destroy(effects.hearts, 200)
    earnTreats(1)
    zoomiesUntil = clock + ZOOMIES_TIME
    music.play(music.melodyPlayable(music.baDing), music.PlaybackMode.InBackground)
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Drop, (player, drop) => {
    const type: DropType = drop.data
    drop.destroy(effects.confetti, 200)
    music.play(music.melodyPlayable(music.powerUp), music.PlaybackMode.InBackground)
    if (type == DropType.Triple) {
        tripleUntil = clock + DROP_TIME
        say("TRIPLE WOOF!", 1.5)
    } else if (type == DropType.Magnet) {
        magnetUntil = clock + DROP_TIME
        say("LAB MAGNET!", 1.5)
    } else {
        say("SQUEAKY TOY!", 1.5)
        // Every lab on screen comes running.
        for (const lab of labs.slice()) {
            if (lab.sprite.x < 160) catchLab(lab)
        }
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Furniture, () => {
    if (mode != Mode.Playing || clock < safeUntil) return
    safeUntil = clock + 1.8
    if (pillows > 0) {
        pillows--
        say("BOING!", 1)
        return
    }
    dizzyUntil = clock + 0.6
    scene.cameraShake(3, 250)
    music.play(music.melodyPlayable(music.thump), music.PlaybackMode.InBackground)
    if (caught > 0) {
        caught--
        showFollowers(caught)
        say("BONK! LOST A LAB", 1.5)
    } else {
        say("BONK!", 1)
    }
})

// ---- Every frame ----

// A random height that isn't right in front of DBM, so standing still doesn't pay.
function awayFromDog(gap: number): number {
    let y = randint(42, 106)
    while (Math.abs(y - dog.y) < gap) y = randint(42, 106)
    return y
}

function spawnThings() {
    if (wavesSent < waves.length && clock > 2 + wavesSent * WAVE_GAP) {
        const wave = waves[wavesSent++]
        wave.y = awayFromDog(28)
        for (let i = 0; i < wave.size; i++) {
            const stubborn = Math.percentChance(roomNumber * 8)
            labs.push(new Lab(wave, i, stubborn ? 2 : 1))
        }
    }
    const lastCall = 2 + waves.length * WAVE_GAP
    if (clock > nextFurniture && clock < lastCall) {
        nextFurniture = clock + randint(22, 32) / 10
        const furniture = sprites.create(Math.pickRandom(rooms.all[roomNumber].furniture), SpriteKind.Furniture)
        furniture.left = 162
        furniture.top = randint(rooms.FLOOR_TOP + 4, 118 - furniture.height)
        furniture.vx = -SCROLL_SPEED
        furniture.z = -1
    }
    if (clock > nextTreat && clock < lastCall) {
        nextTreat = clock + randint(25, 45) / 10
        const treat = sprites.create(art.bone, SpriteKind.Treat)
        treat.setPosition(168, randint(40, 110))
        treat.vx = -SCROLL_SPEED
    }
}

function updateLabs(seconds: number) {
    const reach = 26 * powers.peanutButter.level + (clock < magnetUntil ? 40 : 0)
    const step = Math.idiv(game.runtime(), 120) % 2
    for (const lab of labs.slice()) {
        lab.age += seconds
        const spot = rooms.place(lab.wave.pattern, lab.index, lab.wave.size, Math.max(0, lab.age), lab.wave.y, speedLabs())
        const sprite = lab.sprite
        const dx = dog.x - sprite.x
        const dy = dog.y - sprite.y
        const gap = Math.max(1, Math.sqrt(dx * dx + dy * dy))
        if (gap < reach) {
            lab.pullX += dx / gap * 80 * seconds
            lab.pullY += dy / gap * 80 * seconds
        }
        sprite.setPosition(spot.x + lab.pullX, Math.constrain(spot.y + lab.pullY, rooms.FLOOR_TOP + 6, 112))
        sprite.setImage((lab.barksNeeded > 1 ? art.ballLabLeft : art.labLeft)[step])
        if (sprite.right < 0) {
            labs.removeElement(lab)
            sprite.destroy()
        }
    }
}

function updateDog(seconds: number) {
    const zooming = clock < zoomiesUntil
    if (mode == Mode.Playing) {
        let speed = DOG_SPEED * (1 + 0.2 * powers.fastPaws.level + 0.08 * powers.legs.level)
        if (zooming) speed *= ZOOMIES_BOOST
        if (clock < dizzyUntil) speed = 0
        controller.moveSprite(dog, speed, speed)
    }
    dog.x = Math.constrain(dog.x, 10, 150)
    dog.y = Math.constrain(dog.y, rooms.FLOOR_TOP + 4, 112)
    dog.setImage(art.dog[Math.idiv(game.runtime(), zooming ? 60 : 110) % 2])
    // Blink while DBM can't be bonked.
    dog.setFlag(SpriteFlag.Invisible, clock < safeUntil && Math.idiv(game.runtime(), 100) % 2 == 0)

    trail.unshift(dog.y)
    if (trail.length > 60) trail.pop()
    followers.forEach((follower, i) => {
        // Slide into line, copying DBM's moves a moment later.
        const x = dog.x - 15 * (i + 1)
        follower.x += (x - follower.x) * Math.min(1, 8 * seconds)
        follower.y = trail[Math.min(trail.length - 1, 6 * (i + 1))]
        follower.setImage(art.labRight[Math.idiv(game.runtime() + i * 60, 110) % 2])
    })
}

function tidyUp() {
    for (const kind of [SpriteKind.Furniture, SpriteKind.Treat, SpriteKind.Drop]) {
        for (const sprite of sprites.allOfKind(kind)) if (sprite.right < 0) sprite.destroy()
    }
    for (const bark of sprites.allOfKind(SpriteKind.Bark)) if (bark.left > 160) bark.destroy()
}

game.onUpdate(() => {
    const seconds = Math.min(0.1, game.eventContext().deltaTime)
    modeAge += seconds

    if (mode == Mode.Playing) {
        clock += seconds
        scroll += SCROLL_SPEED * seconds
        spawnThings()
        updateLabs(seconds)
        updateBark()
        if (wavesSent == waves.length && labs.length == 0 && sprites.allOfKind(SpriteKind.Drop).length == 0) {
            setMode(Mode.Leaving)
        }
    } else if (mode == Mode.Leaving) {
        // The doorway scrolls in and DBM lines himself up with it.
        clock += seconds
        scroll += SCROLL_SPEED * 2 * seconds
        if (doorX > 170) doorX = 170
        doorX -= SCROLL_SPEED * 2 * seconds
        dog.y += (76 - dog.y) * Math.min(1, 5 * seconds)
        if (doorX < dog.x - 24) finishRoom()
    }
    updateDog(seconds)
    tidyUp()
})

// ---- Menus ----

function menuLength(): number {
    if (mode == Mode.Home) return powers.toys.length + 1
    return mode == Mode.Choosing ? options.length : 1
}

function moveCursor(by: number) {
    if (mode == Mode.Home || mode == Mode.Choosing) cursor = (cursor + by + menuLength()) % menuLength()
}

controller.up.onEvent(ControllerButtonEvent.Pressed, () => moveCursor(-1))
controller.down.onEvent(ControllerButtonEvent.Pressed, () => moveCursor(1))

controller.A.onEvent(ControllerButtonEvent.Pressed, () => {
    // Ignore A for a moment so barking doesn't pick something by accident.
    if (modeAge < 0.6) return
    if (mode == Mode.Home) {
        if (cursor == 0) startRun()
        else if (powers.buy(powers.toys[cursor - 1])) music.play(music.melodyPlayable(music.powerUp), music.PlaybackMode.InBackground)
        else music.play(music.melodyPlayable(music.thump), music.PlaybackMode.InBackground)
    } else if (mode == Mode.Choosing) {
        options[cursor].level++
        startRoom(roomNumber + 1)
    } else if (mode == Mode.Ended) {
        goHome()
    }
})

// ---- Drawing ----

function center(target: Image, text: string, y: number, color: number) {
    target.print(text, 80 - text.length * 3, y, color, image.font8)
}

function panel(target: Image, x: number, y: number, width: number, height: number, selected: boolean) {
    target.fillRect(x, y, width, height, selected ? 8 : 12)
    target.drawRect(x, y, width, height, selected ? 5 : 11)
}

function drawHome(target: Image) {
    target.fillRect(0, 0, 160, 120, 15)
    center(target, "ADVENTURES OF DBM", 4, 5)
    target.print("NIGHT " + powers.night, 6, 16, 9, image.font8)
    target.drawTransparentImage(art.bone, 112, 16)
    target.print("" + powers.treats, 126, 16, 1, image.font8)

    panel(target, 4, 28, 152, 14, cursor == 0)
    center(target, "START RUNNING!", 31, 1)
    powers.toys.forEach((toy, i) => {
        const y = 44 + i * 15
        panel(target, 4, y, 152, 14, cursor == i + 1)
        target.print(toy.name + " " + toy.level + "/" + toy.max, 9, y + 3, 1, image.font8)
        const price = toy.full() ? "MAX" : "" + powers.price(toy)
        target.print(price, 150 - price.length * 6, y + 3, toy.full() || powers.treats >= powers.price(toy) ? 5 : 11, image.font8)
    })
    center(target, cursor == 0 ? "Hold A to bark at labs" : powers.toys[cursor - 1].about, 108, 13)
}

function drawChoices(target: Image) {
    target.fillRect(0, 0, 160, 120, 15)
    center(target, message, 4, 5)
    center(target, caught + " LABS (GOAL " + goal + ")", 15, 9)
    options.forEach((power, i) => {
        const y = 28 + i * 27
        panel(target, 4, y, 152, 25, cursor == i)
        target.print(power.name, 9, y + 3, 5, image.font8)
        if (power.max > 1) target.print((power.level + 1) + "/" + power.max, 132, y + 3, 11, image.font8)
        target.print(power.about, 9, y + 14, 1, image.font8)
    })
    center(target, "PICK A POWER-UP", 110, 13)
}

function drawEnding(target: Image) {
    target.fillRect(0, 0, 160, 120, 15)
    center(target, won ? "GOOD BOY, DBM!" : "TOO MANY LABS GOT AWAY", 14, 5)
    center(target, won ? "The whole house is asleep" : rooms.all[roomNumber].name + ": " + caught + " OF " + goal, 28, 9)
    center(target, "LABS CAUGHT: " + caughtThisRun, 50, 1)
    center(target, "TREATS EARNED: " + treatsThisRun, 64, 1)
    if (won) center(target, "NIGHT " + powers.night + " UNLOCKED!", 78, 5)
    center(target, "Press A", 104, 13)
}

function drawDoorway(target: Image) {
    const x = Math.round(doorX)
    target.fillRect(x, 8, 14, 112, 12)
    target.drawLine(x, 24, x, 119, 11)
    target.fillRect(x, 56, 14, 38, 14)
    target.fillRect(x, 59, 14, 32, 7)
}

// Floor and walls, behind everything.
scene.createRenderable(-100, target => {
    const x = -(Math.round(scroll) % 160)
    target.drawImage(rooms.background, x, 0)
    target.drawImage(rooms.background, x + 160, 0)
    if (mode == Mode.Leaving) drawDoorway(target)
})

// Score bar and menus, in front of everything.
scene.createRenderable(100, target => {
    if (mode == Mode.Home) return drawHome(target)
    if (mode == Mode.Choosing) return drawChoices(target)
    if (mode == Mode.Ended) return drawEnding(target)

    target.fillRect(0, 0, 160, 10, 15)
    target.print(rooms.all[roomNumber].name, 2, 1, 1, image.font8)
    const score = "LABS " + caught + "/" + goal
    target.print(score, 158 - score.length * 6, 1, caught >= goal ? 5 : 9, image.font8)
    if (clock < messageUntil) {
        target.fillRect(80 - message.length * 3 - 3, 13, message.length * 6 + 5, 12, 15)
        center(target, message, 15, 5)
    }
})
