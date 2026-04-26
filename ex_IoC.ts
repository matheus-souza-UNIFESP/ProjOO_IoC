const Direction = {
    N: 0,
    NE: 1,
    E: 2,
    SE: 3,
    S: 4,
    SW: 5,
    W: 6,
    NW: 7
} as const

type Direction = typeof Direction[keyof typeof Direction]
const dirNames = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]

interface Observer {
    update(subject: Subject): void  //Função callback, utiliza modelo Push
}

abstract class Subject {
    constructor(public name: string) {}
    protected observers: Observer[] = []

    addObserver(obs: Observer): void {
        this.observers.push(obs)
    }

    removeObserver(obs: Observer): void {
        this.observers = this.observers.filter(o => o !== obs)
    }

    notifyObservers(): void {
        this.observers.forEach((obs: Observer) => obs.update(this))  //IoC: Sujeito transfere controles para os observadores
    }
}

class PCD extends Subject {
    constructor(name: string) {
        super(name)
    }

    temperature: number = randTemperature()
    windDirection: Direction = randWind()
    isRaining: boolean = randRain(false)

    newTemperature(): void {
        this.temperature = randTemperature()
    }

    newWindDirection(): void {
        this.windDirection = randWind()
    }

    newRain(): void {
        this.isRaining = randRain(this.isRaining)
    }

    runSensors(): void {
        this.newTemperature()
        this.newWindDirection()
        this.newRain()

        this.notifyObservers()  //IoC: PCD apenas alerta os observadores, e eles decidem o que fazer com as informações
    }
}

class Institution implements Observer {
    constructor(public name: string) {}

    update(sub: Subject): void {
        const pcd = sub as PCD
        console.log(`${this.name} recebeu atualização de ${pcd.name}:`)
        console.log(`Temperatura: ${pcd.temperature}°C`)
        console.log(`Direção do vento: ${dirNames[pcd.windDirection]}`)
        console.log(`Chovendo: ${pcd.isRaining ? 'Sim' : 'Não'}`)
        console.log('------------------------------')
    }
}

function randTemperature(): number {
    const min = 15
    const max = 40

    return Math.floor(((Math.random() + Math.random()) / 2) * (max - min + 1)) + min  //inteiros entre 15 e 40 inclusivo, com maior peso para valores médios
}

function randRain(alreadyRaining: boolean): boolean {
    const chance = alreadyRaining ? 0.6 : 0.4  //60% de chance do estado de chuva permanecer o mesmo
    return Math.random() < chance
}

function randWind(): Direction {
    return Math.floor(Math.random() * 8) as Direction
}

const manaus = new PCD("Manaus")
const itacotiara = new PCD("Itacotiara")
const parintins = new PCD("Parintins")
const coari = new PCD("Coari")
const tabatinga = new PCD("Tabatinga")

const unifesp = new Institution("UNIFESP")
const usp = new Institution("USP")
const unesp = new Institution("UNESP")
const unicamp = new Institution("UNICAMP")
const ufabc = new Institution("UFABC")

manaus.addObserver(unifesp)
manaus.addObserver(usp)

itacotiara.addObserver(usp)
itacotiara.addObserver(unesp)

parintins.addObserver(unicamp)

coari.addObserver(unifesp)
coari.addObserver(ufabc)

tabatinga.addObserver(unesp)
tabatinga.addObserver(ufabc)

manaus.runSensors()
parintins.runSensors()
tabatinga.runSensors()