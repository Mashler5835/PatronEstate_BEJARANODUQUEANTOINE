export class InTransitState {
    constructor() {
        this.timer = null;
    }
    handle(context) {
        console.log("🏍️ Repartidor en camino...");
        this.timer = window.setTimeout(() => {
            context.entregar();
        }, 5000);
    }
    getName() { return "En camino"; }
    getIcon() { return "🏍️"; }
    getNextTransition() {
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
    }
}
