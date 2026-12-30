// All of the pixel art lives here. Each character is one pixel, using the palette in pxt.json.
namespace art {
    // DBM's coat. The drawings use a blue merle: b = main coat, c = patches, e = copper, 1 = white.
    // Eyes: 9 = blue, a = brownish green.
    // Black tri: COAT = 15, PATCH = 15.  Red merle: COAT = 13, PATCH = 14.
    const COAT = 11
    const PATCH = 12

    function coat(picture: Image): Image {
        // Patches first, so recolouring the coat can't be mistaken for a patch.
        picture.replace(12, PATCH)
        picture.replace(11, COAT)
        // Trim the empty right column so DBM is the same shape facing either way.
        const trimmed = image.create(15, 16)
        trimmed.drawTransparentImage(picture, 0, 0)
        return trimmed
    }

    export function flipped(frames: Image[]): Image[] {
        return frames.map(frame => {
            const copy = frame.clone()
            copy.flipX()
            return copy
        })
    }

    // Everyone is drawn facing right.
    export const dog = [
        coat(img`
            . . . . . . . . . . . . . . . .
            . . . . . . . . . . . . . . . .
            . . . . . . . . . c c . c c . .
            . . . . . . . . . c b 1 b c . .
            . . . . . . . . . b 9 1 b a . .
            . . . . . . . . . e 9 1 b a . .
            . . . . . . . . . e e 1 1 1 f .
            . b b b c b b c b 1 1 1 1 1 . .
            b b c b b b c c b 1 1 1 . . . .
            . b b b c b b b b 1 1 1 . . . .
            . c b b b b c b b 1 1 . . . . .
            . b b 1 1 1 1 b b 1 1 . . . . .
            . e e . . . . . e 1 . . . . . .
            . e . e . . . . e . 1 . . . . .
            . 1 . 1 . . . . 1 . 1 . . . . .
            . . . . . . . . . . . . . . . .
        `),
        coat(img`
            . . . . . . . . . . . . . . . .
            . . . . . . . . . . . . . . . .
            . . . . . . . . . c c . c c . .
            . . . . . . . . . c b 1 b c . .
            . . . . . . . . . b 9 1 b a . .
            . . . . . . . . . e 9 1 b a . .
            . . . . . . . . . e e 1 1 1 f .
            . b b b c b b c b 1 1 1 1 1 . .
            b b c b b b c c b 1 1 1 . . . .
            . b b b c b b b b 1 1 1 . . . .
            . c b b b b c b b 1 1 . . . . .
            . b b 1 1 1 1 b b 1 1 . . . . .
            . e e e . . . . e 1 1 . . . . .
            e e . . e . . e . . . 1 . . . .
            1 . . . 1 . . 1 . . . . 1 . . .
            . . . . . . . . . . . . . . . .
        `)
    ]

    export const lab = img`
        . . . . . . . . . . . . . . . .
        . . . . . . . . . 5 5 5 5 . . .
        4 . . . . . . . 4 4 5 5 5 5 . .
        4 4 . . . . . . 4 4 5 f 5 5 5 f
        . 5 . . . . . . 4 4 5 5 5 5 5 5
        . 5 5 5 5 5 5 5 4 4 5 5 5 3 . .
        . 5 5 5 5 5 5 5 5 2 2 2 . . . .
        . 5 5 4 5 5 5 5 5 5 5 5 . . . .
        . 5 5 4 5 5 5 5 5 5 5 . . . . .
        . 5 5 4 4 4 4 4 5 5 5 . . . . .
        . 5 5 . . . . . 5 5 . . . . . .
        . 5 . 4 . . . . 5 . 4 . . . . .
        . 5 . 4 . . . . 5 . 4 . . . . .
    `

    // The same lab with its legs mid-stride.
    function stride(picture: Image): Image {
        const copy = picture.clone()
        copy.fillRect(0, 10, 16, 3, 0)
        copy.fillRect(1, 10, 3, 1, 5)
        copy.fillRect(8, 10, 3, 1, 5)
        copy.setPixel(0, 11, 5)
        copy.setPixel(4, 11, 4)
        copy.setPixel(7, 11, 5)
        copy.setPixel(11, 11, 4)
        return copy
    }

    export const labRight = [lab, stride(lab)]
    export const labLeft = flipped(labRight)

    // A lab with a tennis ball in its mouth won't come until it's been barked at twice.
    export const ballLabLeft = labLeft.map(frame => {
        const copy = frame.clone()
        copy.fillRect(0, 4, 4, 4, 6)
        copy.fillRect(1, 5, 2, 2, 10)
        return copy
    })

    // A curved sound wave. Bigger barks are taller.
    export function barkWave(height: number): Image {
        const wave = image.create(7, height)
        const middle = (height - 1) / 2
        for (let y = 0; y < height; y++) {
            const away = Math.abs(y - middle) / middle
            const x = Math.round(5 * (1 - away * away))
            wave.setPixel(x, y, 1)
            wave.setPixel(x + 1, y, 12)
        }
        return wave
    }

    // Round bubble around a drop, so it stands out from the treats.
    export function bubble(letter: string, color: number): Image {
        const picture = image.create(15, 15)
        picture.fillCircle(7, 7, 7, 1)
        picture.fillCircle(7, 7, 6, color)
        picture.print(letter, 5, 4, 1, image.font8)
        return picture
    }

    export const bone = img`
        . c c . . . . . . c c .
        c 5 5 c . . . . c 5 5 c
        c 5 5 5 c c c c 5 5 5 c
        . c 5 5 5 5 5 5 5 5 c .
        . c 4 4 5 5 5 5 4 4 c .
        c 5 5 4 c c c c 4 5 5 c
        c 4 4 c . . . . c 4 4 c
        . c c . . . . . . c c .
    `

    // ---- 16x16 house tiles ----

    // Builds a tile from rectangles. Each one is [x, y, width, height, color].
    function tile(base: Image, boxes: number[][]): Image {
        const picture = base.clone()
        for (const box of boxes) picture.fillRect(box[0], box[1], box[2], box[3], box[4])
        return picture
    }

    const blank = image.create(16, 16)

    // Floors
    export const wood = tile(blank, [[0, 0, 16, 16, 7], [0, 7, 16, 1, 14], [0, 15, 16, 1, 14], [4, 0, 1, 7, 14], [12, 8, 1, 7, 14]])
    export const kitchenFloor = tile(blank, [[0, 0, 16, 16, 1], [0, 0, 8, 8, 13], [8, 8, 8, 8, 13]])
    export const bathFloor = tile(blank, [[0, 0, 16, 16, 9], [0, 7, 16, 1, 1], [0, 15, 16, 1, 1], [7, 0, 1, 16, 1], [15, 0, 1, 16, 1]])
    export const carpet = tile(blank, [[0, 0, 16, 16, 8], [3, 3, 1, 1, 9], [11, 5, 1, 1, 9], [6, 11, 1, 1, 9], [14, 14, 1, 1, 9]])
    export const rug = tile(blank, [[0, 0, 16, 16, 2], [3, 7, 2, 2, 5], [11, 7, 2, 2, 5], [7, 3, 2, 2, 5], [7, 11, 2, 2, 5]])
    export const dogBed = tile(blank, [[0, 0, 16, 16, 11], [3, 3, 2, 2, 13], [11, 11, 2, 2, 13]])

    // Walls and furniture
    export const wallTop = tile(blank, [[0, 0, 16, 16, 12]])
    export const wall = tile(blank, [[0, 0, 16, 16, 12], [0, 0, 16, 2, 11], [0, 13, 16, 3, 13]])
    export const counter = tile(blank, [[0, 0, 16, 16, 14], [0, 0, 16, 6, 13], [0, 6, 16, 1, 12], [2, 9, 12, 6, 4], [7, 11, 2, 1, 15]])
    export const stove = tile(blank, [[0, 0, 16, 16, 11], [0, 0, 16, 6, 15], [2, 2, 4, 2, 2], [10, 2, 4, 2, 2], [2, 9, 12, 5, 15], [3, 7, 10, 1, 1]])
    export const fridge = tile(blank, [[0, 0, 16, 16, 11], [1, 0, 14, 15, 1], [1, 5, 14, 1, 11], [12, 2, 1, 2, 12], [12, 8, 1, 4, 12]])
    export const table = tile(blank, [[0, 0, 16, 16, 14], [0, 0, 16, 12, 4], [1, 1, 14, 1, 5], [5, 4, 6, 5, 1], [7, 5, 2, 3, 9]])
    export const bookshelf = tile(blank, [[0, 0, 16, 16, 14], [1, 1, 14, 6, 12], [1, 9, 14, 6, 12],
        [2, 2, 2, 5, 2], [4, 3, 2, 4, 9], [7, 2, 2, 5, 6], [10, 3, 3, 4, 5], [2, 10, 3, 5, 8], [6, 11, 2, 4, 3], [9, 10, 2, 5, 1], [12, 11, 2, 4, 2]])
    export const plant = tile(blank, [[5, 10, 6, 5, 2], [4, 9, 8, 2, 14], [6, 1, 4, 8, 6], [2, 3, 5, 3, 6], [9, 3, 5, 3, 6], [3, 6, 10, 2, 6]])
    export const tv = tile(blank, [[0, 11, 16, 4, 14], [1, 1, 14, 9, 15], [2, 2, 12, 7, 9], [2, 6, 12, 3, 6], [7, 10, 2, 1, 15]])
    export const couchLeft = tile(blank, [[1, 1, 15, 13, 6], [1, 4, 3, 10, 12], [4, 7, 12, 1, 12]])
    export const couchMiddle = tile(blank, [[0, 1, 16, 13, 6], [0, 7, 16, 1, 12], [7, 8, 1, 6, 12]])
    export const couchRight = tile(blank, [[0, 1, 15, 13, 6], [12, 4, 3, 10, 12], [0, 7, 12, 1, 12]])
    export const bedTopLeft = tile(blank, [[0, 0, 16, 16, 14], [2, 3, 14, 13, 1], [4, 5, 10, 6, 13]])
    export const bedTopRight = tile(blank, [[0, 0, 16, 16, 14], [0, 3, 14, 13, 1], [2, 5, 10, 6, 13]])
    export const bedBottomLeft = tile(blank, [[0, 0, 16, 16, 14], [2, 0, 14, 14, 2], [2, 0, 14, 3, 5]])
    export const bedBottomRight = tile(blank, [[0, 0, 16, 16, 14], [0, 0, 14, 14, 2], [0, 0, 14, 3, 5]])
    export const tubLeft = tile(blank, [[1, 1, 15, 14, 11], [2, 2, 14, 12, 1], [4, 4, 12, 8, 9]])
    export const tubRight = tile(blank, [[0, 1, 15, 14, 11], [0, 2, 14, 12, 1], [0, 4, 12, 8, 9], [11, 6, 3, 3, 12]])
    export const toilet = tile(blank, [[3, 0, 10, 5, 11], [4, 1, 8, 3, 1], [4, 5, 8, 9, 11], [5, 6, 6, 7, 1], [6, 7, 4, 4, 9]])

    // Sticks tiles together side by side.
    export function row(pieces: Image[]): Image {
        const picture = image.create(16 * pieces.length, 16)
        pieces.forEach((piece, i) => picture.drawTransparentImage(piece, i * 16, 0))
        return picture
    }

    export function stack(top: Image, bottom: Image): Image {
        const picture = image.create(top.width, top.height + bottom.height)
        picture.drawTransparentImage(top, 0, 0)
        picture.drawTransparentImage(bottom, 0, top.height)
        return picture
    }
}
