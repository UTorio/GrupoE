export class Item {

    constructor(name, icon) {
        this.name = name;
        this.icon = icon;
    }

    use(player) {
        // Cada objeto implementará su propio efecto
    }

}


// OBJETO TURBO
export class TurboItem extends Item {

    constructor() {
        super('Turbo', 'turbo');
    }

    use(player) {
        player.applySpeedBoost(5000, 1.8);
    }

}

// OBJETO Escudo
export class ShieldItem extends Item {

    constructor() {
        super('Escudo', 'escudo');
    }

    use(player) {
        player.activateShield();
    }

}

// Pesas
export class WeightsItem extends Item {

    constructor() {
        super('Pesas', 'pesicas');
    }

    use(player) {
        player.activateWeights();
    }

}


// POOL DE OBJETOS
export const itemPool = [
    () => new TurboItem(),
    () => new ShieldItem(),
    () => new WeightsItem()
];