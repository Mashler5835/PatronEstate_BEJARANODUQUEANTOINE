import { IState } from '../interfaces/IState';
import { OrderContext } from '../OrderContext';

export class DeliveredState implements IState {
    handle(context: OrderContext): void {
        console.log("🏠 ¡Pedido entregado exitosamente!");
    }
    
    getName(): string { return "Entregado"; }
    getIcon(): string { return "🏠"; }
}