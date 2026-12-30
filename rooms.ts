// The rooms DBM runs through, in order, and the ways labs can come at him.
namespace rooms {
    export const FLOOR_TOP = 28      // DBM can't run up the wall above this line

    export class Room {
        constructor(public name: string, public floor: Image, public wall: Image[], public furniture: Image[]) { }
    }

    // One screen wide, so it can repeat forever as it scrolls. Handhelds don't have
    // much memory, so all the rooms share this picture and paint over it.
    export const background = image.create(160, 120)

    export function paint(room: Room) {
        for (let x = 0; x < 160; x += 16) {
            for (let y = 24; y < 120; y += 16) background.drawImage(room.floor, x, y)
            background.drawImage(art.wall, x, 8)
        }
        room.wall.forEach((piece, i) => {
            if (piece) background.drawTransparentImage(piece, i * 16, 10)
        })
    }

    const table = art.row([art.table, art.table])
    const couch = art.row([art.couchLeft, art.couchMiddle, art.couchRight])
    const bed = art.stack(art.row([art.bedTopLeft, art.bedTopRight]), art.row([art.bedBottomLeft, art.bedBottomRight]))
    const tub = art.row([art.tubLeft, art.tubRight])

    // name, floor, things along the back wall (null = gap), furniture to dodge
    export const all = [
        new Room("KITCHEN", art.kitchenFloor,
            [art.counter, art.counter, art.stove, art.counter, art.fridge, null, art.counter, art.counter, null, null],
            [art.table, table]),
        new Room("LIVING ROOM", art.wood,
            [art.bookshelf, art.bookshelf, null, art.tv, art.tv, null, art.plant, null, art.bookshelf, null],
            [couch, art.plant, table]),
        new Room("BATHROOM", art.bathFloor,
            [null, art.counter, art.counter, null, null, art.toilet, null, art.counter, null, null],
            [tub, art.toilet]),
        new Room("PLAYROOM", art.wood,
            [art.bookshelf, null, art.bookshelf, null, art.plant, null, art.tv, null, art.bookshelf, null],
            [art.bookshelf, table, art.plant]),
        new Room("KID'S ROOM", art.carpet,
            [art.bookshelf, art.bookshelf, null, null, art.tv, null, null, art.bookshelf, null, null],
            [bed, art.bookshelf, art.table]),
        new Room("BIG BEDROOM", art.carpet,
            [null, art.bookshelf, null, art.plant, null, art.tv, art.tv, null, art.bookshelf, null],
            [bed, couch, art.plant])
    ]

    // ---- Formations ----

    export enum Pattern { Line, Snake, Vee, Loop, Swoop, Hover }
    export const PATTERNS = 6

    // Where lab number `i` of `size` should be, `t` seconds after it sets off.
    export function place(pattern: Pattern, i: number, size: number, t: number, y: number, speed: number): { x: number, y: number } {
        const x = 170 - speed * t
        switch (pattern) {
            case Pattern.Snake:
                return { x: x, y: y + 26 * Math.sin(2.2 * t) }
            case Pattern.Vee:
                return { x: x - 12 * Math.abs(i - (size - 1) / 2), y: y + 15 * (i - (size - 1) / 2) }
            case Pattern.Loop:
                return { x: x + 24 * Math.sin(2.6 * t), y: y + 24 * Math.cos(2.6 * t) }
            case Pattern.Swoop:
                return { x: x, y: 74 - 36 * Math.cos(1.5 * t) }
            case Pattern.Hover: {
                // Galaga style: line up on the right, sway together, then dash off one at a time.
                const slotX = 146 - 18 * (i % 2)
                const slotY = 40 + i * 68 / Math.max(1, size - 1)
                const dashAt = 2.5 + i * 0.5
                if (t < 1) return { x: 170 + (slotX - 170) * t, y: slotY }
                if (t < dashAt) return { x: slotX, y: slotY + 6 * Math.sin(3 * (t - 1)) }
                return { x: slotX - speed * 2 * (t - dashAt), y: slotY + 6 * Math.sin(3 * (t - 1)) }
            }
            default:
                return { x: x, y: y }
        }
    }
}
