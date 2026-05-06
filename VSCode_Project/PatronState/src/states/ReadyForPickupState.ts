import { IState } from '../interfaces/IState';
import { OrderContext } from '../OrderContext';

export class ReadyForPickupState implements IState {
    private timer: number | null = null;
    
    handle(context: OrderContext): void {
        console.log("📦 Pedido listo para recoger. Esperando repartidor...");
        this.timer = window.setTimeout(() => {
            context.recoger();
        }, 2000);
    }
    
    getName(): string { return "Listo para recoger"; }
    getIcon(): string { return "📦"; }
    
    getNextTransition(): void {
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
    }
}