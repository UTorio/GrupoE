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

        const body = player.sprite.body;

        const direction = player.facing || 1;

        body.setVelocityX(direction * 3550);
        body.setVelocityY(-400);

    }

}


// POOL DE OBJETOS
export const itemPool = [
    () => new TurboItem()
];