export class ReadyForPickupState {
    constructor() {
        this.timer = null;
    }
    handle(context) {
        console.log("📦 Pedido listo para recoger. Esperando repartidor...");
        this.timer = window.setTimeout(() => {
            context.recoger();
        }, 2000);
    }
    getName() { return "Listo para recoger"; }
    getIcon() { return "📦"; }
    getNextTransition() {
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
    }
}
