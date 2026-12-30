// Power-ups. `runPowers` reset every run; `toys` are bought with treats and kept forever.
class Power {
    level = 0
    constructor(public name: string, public about: string, public max: number, public cost = 0) { }
    full(): boolean {
        return this.level >= this.max
    }
}

namespace powers {
    // ---- Picked between rooms ----
    export const bigBark = new Power("BIG BARK", "Your barks are taller", 3)
    export const quickBark = new Power("QUICK BARK", "Bark more often", 3)
    export const wideBark = new Power("DOUBLE WOOF", "One more bark at a time", 3)
    export const longBark = new Power("ECHO", "Barks go through labs", 1)
    export const peanutButter = new Power("PEANUT BUTTER", "Nearby labs come to you", 3)
    export const fastPaws = new Power("FAST PAWS", "Move faster", 3)
    export const pillow = new Power("PILLOW ARMOR", "Ignore 1 bonk each room", 2)
    export const buddy = new Power("LAB BUDDY", "A lab barks beside you", 2)

    export const runPowers = [bigBark, quickBark, wideBark, longBark, peanutButter, fastPaws, pillow, buddy]

    export function resetRun() {
        for (const power of runPowers) power.level = 0
    }

    // Up to `count` different powers that aren't maxed out yet.
    export function choices(count: number): Power[] {
        const left = runPowers.filter(power => !power.full())
        const picked: Power[] = []
        while (picked.length < count && left.length > 0) {
            picked.push(left.removeAt(randint(0, left.length - 1)))
        }
        return picked
    }

    // ---- Bought at home. Each level costs more than the last. ----
    export const legs = new Power("LONGER LEGS", "Always run faster", 3, 10)
    export const lungs = new Power("BIG LUNGS", "Always bark faster", 3, 10)
    export const headStart = new Power("HEAD START", "Begin with a power-up", 2, 20)
    export const secondWind = new Power("SECOND WIND", "Survive 1 failed room", 1, 30)

    export const toys = [legs, lungs, headStart, secondWind]

    export let treats = 0
    export let night = 1

    export function price(toy: Power): number {
        return toy.cost * (toy.level + 1)
    }

    export function addTreats(count: number) {
        treats += count
    }

    export function nextNight() {
        night++
    }

    export function buy(toy: Power): boolean {
        if (toy.full() || treats < price(toy)) return false
        treats -= price(toy)
        toy.level++
        save()
        return true
    }

    export function save() {
        settings.writeNumber("treats", treats)
        settings.writeNumber("night", night)
        for (const toy of toys) settings.writeNumber(toy.name, toy.level)
    }

    export function load() {
        treats = settings.readNumber("treats") || 0
        night = settings.readNumber("night") || 1
        for (const toy of toys) toy.level = settings.readNumber(toy.name) || 0
    }
}
