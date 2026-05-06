import { IState } from '../interfaces/IState';
import { OrderContext } from '../OrderContext';

export class ConfirmedState implements IState {
    private timer: number | null = null;
    
    handle(context: OrderContext): void {
        console.log("✅ Pedido confirmado. El restaurante comienza a preparar...");
        this.timer = window.setTimeout(() => {
            context.preparar();
        }, 3000);
    }
    
    getName(): string { return "Confirmado"; }
    getIcon(): string { return "✅"; }
    
    getNextTransition(): void {
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
    }
}