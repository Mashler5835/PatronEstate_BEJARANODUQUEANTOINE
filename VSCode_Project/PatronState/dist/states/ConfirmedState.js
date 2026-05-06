export class ConfirmedState {
    constructor() {
        this.timer = null;
    }
    handle(context) {
        console.log("✅ Pedido confirmado. El restaurante comienza a preparar...");
        this.timer = window.setTimeout(() => {
            context.preparar();
        }, 3000);
    }
    getName() { return "Confirmado"; }
    getIcon() { return "✅"; }
    getNextTransition() {
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
    }
}
