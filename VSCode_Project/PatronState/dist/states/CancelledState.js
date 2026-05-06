export class CancelledState {
    constructor(reason = "Cancelado por el usuario") {
        this.reason = reason;
    }
    handle(context) {
        console.log(`❌ Pedido cancelado: ${this.reason}`);
    }
    getName() { return `Cancelado - ${this.reason}`; }
    getIcon() { return "❌"; }
}
