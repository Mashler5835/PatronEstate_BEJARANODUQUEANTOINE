import { IState } from '../interfaces/IState';
import { OrderContext } from '../OrderContext';

export class InTransitState implements IState {
    private timer: number | null = null;
    
    handle(context: OrderContext): void {
        console.log("🏍️ Repartidor en camino...");
        this.timer = window.setTimeout(() => {
            context.entregar();
        }, 5000);
    }
    
    getName(): string { return "En camino"; }
    getIcon(): string { return "🏍️"; }
    
    getNextTransition(): void {
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
    }
}