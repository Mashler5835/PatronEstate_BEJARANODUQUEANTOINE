export class PreparingState {
    constructor() {
        this.timer = null;
    }
    handle(context) {
        console.log("👨‍🍳 Preparando pedido...");
        this.timer = window.setTimeout(() => {
            context.listo();
        }, 4000);
    }
    getName() { return "Preparando"; }
    getIcon() { return "👨‍🍳"; }
    getNextTransition() {
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
    }
}
