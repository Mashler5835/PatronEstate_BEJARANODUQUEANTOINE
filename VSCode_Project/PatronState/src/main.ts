import { OrderContext } from './OrderContext';
import { UIManager, setupGlobalEvents } from './UIManager';

const order = new OrderContext("ORDER-001");
const uiManager = new UIManager(order);
setupGlobalEvents(uiManager);

// Ya no iniciamos automáticamente aquí
console.log("🛑 Esperando crear nuevo pedido...");