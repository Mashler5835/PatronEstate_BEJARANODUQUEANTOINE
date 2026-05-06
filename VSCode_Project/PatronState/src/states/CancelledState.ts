import { IState } from '../interfaces/IState';
import { OrderContext } from '../OrderContext';

export class CancelledState implements IState {
    private reason: string;
    
    constructor(reason: string = "Cancelado por el usuario") {
        this.reason = reason;
    }
    
    handle(context: OrderContext): void {
        console.log(`❌ Pedido cancelado: ${this.reason}`);
    }
    
    getName(): string { return `Cancelado - ${this.reason}`; }
    getIcon(): string { return "❌"; }
}