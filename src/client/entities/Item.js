export class Item {

    constructor(name, icon) {
        this.name = name;
        this.icon = icon;
    }

    use(player) {
        // Cada objeto implementará su propio efecto
    }

}


// OBJETO DE PRUEBA: TURBO
export class TurboItem extends Item {

    constructor() {
        super('Turbo', 'turbo');
    }

    use(player) {
        player.applySpeedBoost(5000, 1.8);
    }

}


// POOL DE OBJETOS
export const itemPool = [
    () => new TurboItem()
];