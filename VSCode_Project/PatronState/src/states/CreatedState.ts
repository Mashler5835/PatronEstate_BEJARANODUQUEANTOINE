import { IState } from '../interfaces/IState';
import { OrderContext } from '../OrderContext';

export class CreatedState implements IState {
    private timer: number | null = null;
    
    handle(context: OrderContext): void {
        // Solo iniciar timer si no se ha iniciado antes
        if (this.timer === null) {
            console.log("📋 Pedido creado. Esperando confirmación del restaurante...");
            this.timer = window.setTimeout(() => {
                context.confirmar();
            }, 2000);
        }
    }
    
    getName(): string { return "Creado"; }
    getIcon(): string { return "📋"; }
    
    getNextTransition(): void {
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
    }
}