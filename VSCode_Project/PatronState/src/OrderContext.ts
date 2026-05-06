import { IState } from './interfaces/IState';
import { CreatedState } from './states/CreatedState';
import { ConfirmedState } from './states/ConfirmedState';
import { PreparingState } from './states/PreparingState';
import { ReadyForPickupState } from './states/ReadyForPickupState';
import { InTransitState } from './states/InTransitState';
import { DeliveredState } from './states/DeliveredState';
import { CancelledState } from './states/CancelledState';

export class OrderContext {
    private _state: IState;
    private orderId: string;
    
    constructor(orderId: string) {
        this.orderId = orderId;
        this._state = new CreatedState();
    }
    
    get state(): IState { return this._state; }
    
    set state(newState: IState) {
        const oldState = this._state.getName();
        
        if (this._state.getNextTransition) {
            this._state.getNextTransition();
        }
        
        this._state = newState;
        this.onStateChange(oldState, newState.getName());
        this._state.handle(this);
    }
    
    confirmar(): void {
        if (this._state instanceof CreatedState) {
            console.log("⏱️ Restaurante confirma automáticamente...");
            this.state = new ConfirmedState();
        }
    }
    
    preparar(): void {
        if (this._state instanceof ConfirmedState) {
            console.log("⏱️ Comenzando preparación automática...");
            this.state = new PreparingState();
        }
    }
    
    listo(): void {
        if (this._state instanceof PreparingState) {
            console.log("⏱️ Pedido listo automáticamente...");
            this.state = new ReadyForPickupState();
        }
    }
    
    recoger(): void {
        if (this._state instanceof ReadyForPickupState) {
            console.log("⏱️ Repartidor recoge automáticamente...");
            this.state = new InTransitState();
        }
    }
    
    entregar(): void {
        if (this._state instanceof InTransitState) {
            console.log("⏱️ Entrega completada automáticamente...");
            this.state = new DeliveredState();
        }
    }
    
    cancelar(reason: string): void {
        if (!(this._state instanceof DeliveredState) && 
            !(this._state instanceof CancelledState)) {
            
            if (this._state.getNextTransition) {
                this._state.getNextTransition();
            }
            
            console.log(`⚠️ Cancelando pedido: ${reason}`);
            this.state = new CancelledState(reason);
        }
    }
    
    private onStateChange(oldState: string, newState: string): void {
        if (typeof window !== 'undefined') {
            const event = new CustomEvent('stateChange', { 
                detail: { oldState, newState, state: this._state } 
            });
            window.dispatchEvent(event);
        }
    }
}