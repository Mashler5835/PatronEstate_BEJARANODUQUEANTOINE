import { IState } from '../interfaces/IState';
import { OrderContext } from '../OrderContext';

export class PreparingState implements IState {
    private timer: number | null = null;
    
    handle(context: OrderContext): void {
        console.log("👨‍🍳 Preparando pedido...");
        this.timer = window.setTimeout(() => {
            context.listo();
        }, 4000);
    }
    
    getName(): string { return "Preparando"; }
    getIcon(): string { return "👨‍🍳"; }
    
    getNextTransition(): void {
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
    }
}