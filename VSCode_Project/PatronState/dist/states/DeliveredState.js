export class DeliveredState {
    handle(context) {
        console.log("🏠 ¡Pedido entregado exitosamente!");
    }
    getName() { return "Entregado"; }
    getIcon() { return "🏠"; }
}
