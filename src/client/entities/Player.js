

import Phaser from 'phaser';

export class Player {

    constructor(scene, x, y, controls,color) {

        this.scene = scene;

       // Crear personaje animado
this.sprite = scene.physics.add.sprite(
    x,
    y,
    'walkrun1'
);

// Tamaño visual del personaje
this.sprite.setDisplaySize(64, 64);
this.sprite.setTint(color);
// Configurar físicas
this.sprite.body.setCollideWorldBounds(true);
this.sprite.body.setMaxVelocity(10000, 1000);
this.sprite.body.setDragX(1000);
this.sprite.body.setGravityY(1200);

// Tamaño de la hitbox
this.sprite.body.setSize(84, 333, true);

        this.sprite.body.setCollideWorldBounds(true);

        // Configurar físicas
        this.sprite.body.setMaxVelocity(600, 1000);
        this.sprite.body.setDragX(1000);
        this.sprite.body.setGravityY(1200);

        // Controles
        this.controls = scene.input.keyboard.addKeys(controls);
        
        // Velocidad del jugador
        this.baseSpeed = 200;
        this.acceleration = 1200;

        // Penalización por pinchos
        this.slowUntil = 0;
        this.slowMultiplier = 2;

        //Boosts
        this.speedBoostUntil = 0;
        this.speedMultiplier = 1;

        // Configuración del empuje
        this.pushRadius = 90;
        this.pushForce = 600;
        this.pushUpForce = 380;
        this.pushCooldown = 700;
        this.lastPush = 0;

        // Visual del empuje
        this.pushCircle = scene.add.circle(
            x, y, this.pushRadius,
            0xffffff, 0.15
        );

        this.pushCircle.setStrokeStyle(2, 0xffffff, 0.5);
        this.pushCircle.setVisible(false);

        // Dirección hacia la que mira
        this.facing = 1;

        // Objeto que lleva el jugador
        this.item = null;

        //ejcuo
        this.hasShield = false;
        this.shieldUntil = 0;
        // Efecto visual del escudo
        this.shieldVisual = this.scene.add.circle(
            x, y, 42,
            0x00ccff, 0.18
        );

        this.shieldVisual.setStrokeStyle(3, 0x66eeff, 0.8);
        this.shieldVisual.setDepth(90);
        this.shieldVisual.setVisible(false);

        // Icono del objeto
        this.itemIcon = null;

        // Control del knockback
        this.knockbackUntil = 0;
        this.wasKnockedBack = false;
        this.knockbackDuration = 200;

// Efectos de sonido
this.Jump = scene.sound.add('jump', {
    loop: false,
    volume: 0.05
});

this.Onda = scene.sound.add('onda', {
    loop: false,
    volume: 0.2
});
this.DMG = scene.sound.add('Damage', {
    loop: false,
    volume: 0.2});
    }

 
update() {

    const body = this.sprite.body;

    // Calcular velocidad máxima
    let currentSpeed = this.baseSpeed;
    let currentAcceleration = this.acceleration;

    // Penalización de velocidad
    if (this.scene.time.now < this.slowUntil) {
        currentSpeed *= this.slowMultiplier;
        currentAcceleration *= this.slowMultiplier;
    }

    // Aumento de velocidad
    if (this.scene.time.now < this.speedBoostUntil) {
        currentSpeed *= this.speedMultiplier;
        currentAcceleration *= this.speedMultiplier;
    }

        // Comprobar si está recibiendo un empujón
    const inKnockback = this.scene.time.now < this.knockbackUntil;

    // Si termina el empujón, recuperar el rozamiento normal
    if (!inKnockback && this.wasKnockedBack) {

        body.setDragX(1000);
        this.wasKnockedBack = false;

    }

    // Movimiento horizontal
    if (inKnockback) {

        // No permitir que el control contrarreste el empujón
        body.setAccelerationX(0);

    }
    else if (this.controls.left.isDown) {

        body.setAccelerationX(-currentAcceleration);
        this.facing = -1;

    }
    else if (this.controls.right.isDown) {

        body.setAccelerationX(currentAcceleration);
        this.facing = 1;

    }
    else {

        body.setAccelerationX(0);

    }

    // Limitar velocidad
    if (inKnockback) {
    body.setMaxVelocity(4000, 8000);
    }
    else {
        body.setMaxVelocity(currentSpeed * 2, 1000);
    }

    // Saltar
    if (
        Phaser.Input.Keyboard.JustDown(this.controls.up) &&
        body.blocked.down
        
    ) {
        body.setVelocityY(-800);
        this.Jump.play();
    }

    // Empujar
    if (Phaser.Input.Keyboard.JustDown(this.controls.down)) {
        this.push();
        this.Onda.play();
    }

    // Utilizar objeto
    if (
        this.controls.object &&
        Phaser.Input.Keyboard.JustDown(this.controls.object)
    ) {
        this.useItem();
    }

    // Actualizar círculo de empuje
    this.pushCircle.setPosition(
        this.sprite.x,
        this.sprite.y
    );

    // Actualizar icono del objeto
    if (this.itemIcon) {
        this.itemIcon.setPosition(
            this.sprite.x,
            this.sprite.y - 40
        );
    }

    // Actualizar visual del escudo
    if (this.shieldVisual) {
        this.shieldVisual.setPosition(
            this.sprite.x,
            this.sprite.y
        );

        this.shieldVisual.setVisible(
            this.hasShield &&
            this.scene.time.now < this.shieldUntil
        );
    }

    // Efecto de pesas
    this.weightsUntil = 0;
    this.weightsPushMultiplier = 1;

    // GIRAR PERSONAJE
    this.sprite.setFlipX(this.facing === -1);

    // Comprobar si está en el suelo
    const onGround = body.blocked.down || body.touching.down;

    // Comprobar movimiento
    const moving = Math.abs(body.velocity.x) > 10;

    // Elegir animación
    if (!onGround) {

        this.sprite.anims.play('player-jump', true);

    }
    else if (moving) {

        this.sprite.anims.play('player-walk', true);

    }
    else {

        this.sprite.anims.stop();
        this.sprite.setTexture('walkrun1');

    }
}

    applyKnockback(forceX, forceY) {

        const body = this.sprite.body;

        console.log("RECIBIENDO EMPUJÓN");
        console.log("Pesas activas:", this.scene.time.now < this.weightsUntil);

        // Escudo
        if (this.hasShield && this.scene.time.now < this.shieldUntil) {
            this.hasShield = false;
            this.shieldUntil = 0;
            this.shieldVisual.setVisible(false);
            return;
        }

        // Inmunidad de las pesas
        if (Date.now() < this.weightsUntil) {
            console.log("EMPUJÓN ANULADO");
            return;
        }

        body.setAccelerationX(0);
        body.setDragX(0);

        this.knockbackUntil =
            this.scene.time.now + this.knockbackDuration;

        this.wasKnockedBack = true;

        body.setVelocity(forceX, forceY);
    }

    push() {

        const now = this.scene.time.now;

        // Comprobar cooldown
        if (now - this.lastPush < this.pushCooldown) {
            return;
        }

        this.lastPush = now;

        // Mostrar círculo
        this.pushCircle.setPosition(
            this.sprite.x,
            this.sprite.y
        );

        this.pushCircle.setVisible(true);

        // Ocultar círculo después de un instante
        this.scene.time.delayedCall(180, () => {
            this.pushCircle.setVisible(false);
        });

        // Comprobar jugadores cercanos
        this.scene.players.forEach(player => {

            // No empujarse a uno mismo
            if (player === this) return;

            const dx = player.sprite.x - this.sprite.x;
            const dy = player.sprite.y - this.sprite.y;

            const distance = Math.sqrt(dx * dx + dy * dy);

            // Comprobar si está dentro del radio
            if (distance <= this.pushRadius) {

                // Comprobar si tenemos las pesas activas
                const weightsActive = Date.now() < this.weightsUntil;

                const multiplier = weightsActive ? 2 : 1;

                // Dirección del empuje
                const angle = Math.atan2(dy, dx);

                const forceX = Math.cos(angle) * this.pushForce * multiplier;
                const forceY = Math.sin(angle) * this.pushForce * multiplier;

                console.log("POTENCIA DEL EMPUJE:", multiplier);

                player.applyKnockback(
                    forceX,
                    forceY - this.pushUpForce * multiplier
                );
                // Sincronizar el empujón si estamos jugando online
        if (this.scene.sendKnockback) {

            this.scene.sendKnockback(forceX,     forceY - this.pushUpForce);

        }

            }

        });
        // Girar el personaje según la dirección
this.sprite.setFlipX(this.facing === -1);
    }

    applySlow(duration, multiplier) {

        // El escudo bloquea la próxima penalización
        if (this.hasShield && this.scene.time.now < this.shieldUntil) {
            this.hasShield = false;
            this.shieldUntil = 0;
            this.shieldVisual.setVisible(false);
            return;
        }

        // Evitar reiniciar la penalización mientras está activa
        if (this.scene.time.now < this.slowUntil) {
            return;
        }
        this.DMG.play();
        this.slowUntil = this.scene.time.now + duration;
        this.slowMultiplier = multiplier;

    }

    applySpeedBoost(duration, multiplier) {
    this.speedBoostUntil = Math.max(
        this.speedBoostUntil,
        this.scene.time.now + duration
    );
    this.speedMultiplier = multiplier;
    }


    giveItem(item) {

        // No recoger si ya tenemos uno
        if (this.item !== null) return;

        this.item = item;

        // Crear icono encima del jugador
        this.itemIcon = this.scene.add.image(
            this.sprite.x,
            this.sprite.y - 40,
            item.icon
        );
        this.itemIcon.setDisplaySize(32, 32);
        this.itemIcon.setOrigin(0.5);
        this.itemIcon.setDepth(100);

    }


    useItem() {

        // Comprobar si tenemos objeto
        if (this.item === null) return;

        // Activar efecto
        this.item.use(this);

        // Eliminar icono
        if (this.itemIcon) {
            this.itemIcon.destroy();
            this.itemIcon = null;
        }

        // Vaciar inventario
        this.item = null;

    }

    activateShield() {
        this.hasShield = true;

        this.shieldUntil = this.scene.time.now + 5000;
    }

activateWeights() {

    this.weightsUntil = Date.now() + 10000;
    this.weightsPushMultiplier = 2;

    console.log("PESAS ACTIVADAS");
    console.log("Hasta:", this.weightsUntil);

}

}
