import { OrderContext } from '../OrderContext';

export interface IState {
    handle(context: OrderContext): void;
    getName(): string;
    getIcon(): string;
    getNextTransition?(): void;
}