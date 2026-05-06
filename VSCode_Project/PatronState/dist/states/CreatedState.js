export class CreatedState {
    constructor() {
        this.timer = null;
    }
    handle(context) {
        // Solo iniciar timer si no se ha iniciado antes
        if (this.timer === null) {
            console.log("📋 Pedido creado. Esperando confirmación del restaurante...");
            this.timer = window.setTimeout(() => {
                context.confirmar();
            }, 2000);
        }
    }
    getName() { return "Creado"; }
    getIcon() { return "📋"; }
    getNextTransition() {
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
    }
}
