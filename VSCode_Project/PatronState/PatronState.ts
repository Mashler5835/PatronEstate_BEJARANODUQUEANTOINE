// ==========================================
// PATRÓN ESTADO - LÓGICA DE NEGOCIO CON TEMPORIZADORES
// ==========================================

// Interfaz Estado
interface IState {
    handle(context: OrderContext): void;
    getName(): string;
    getIcon(): string;
    getNextTransition?(): void; // Método opcional para transición automática
}

// ==========================================
// ESTADOS CONCRETOS
// ==========================================

class CreatedState implements IState {
    private timer: number | null = null;
    
    handle(context: OrderContext): void {
        console.log("📋 Pedido creado. Esperando confirmación del restaurante...");
        
        // Simular que el restaurante confirma después de 2 segundos
        this.timer = window.setTimeout(() => {
            context.confirmar();
        }, 2000);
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

class ConfirmedState implements IState {
    private timer: number | null = null;
    
    handle(context: OrderContext): void {
        console.log("✅ Pedido confirmado. El restaurante comienza a preparar...");
        
        // Simular tiempo de preparación (3 segundos)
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

class PreparingState implements IState {
    private timer: number | null = null;
    
    handle(context: OrderContext): void {
        console.log("👨‍🍳 Preparando pedido...");
        
        // Simular tiempo de preparación (4 segundos)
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

class ReadyForPickupState implements IState {
    private timer: number | null = null;
    
    handle(context: OrderContext): void {
        console.log("📦 Pedido listo para recoger. Esperando repartidor...");
        
        // Simular que el repartidor recoge el pedido (2 segundos)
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

class InTransitState implements IState {
    private timer: number | null = null;
    
    handle(context: OrderContext): void {
        console.log("🏍️ Repartidor en camino...");
        
        // Simular tiempo de entrega (5 segundos)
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

class DeliveredState implements IState {
    handle(context: OrderContext): void {
        console.log("🏠 ¡Pedido entregado exitosamente!");
    }
    
    getName(): string { return "Entregado"; }
    getIcon(): string { return "🏠"; }
}

class CancelledState implements IState {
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

// ==========================================
// CONTEXTO (OrderContext)
// ==========================================

class OrderContext {
    private _state: IState;
    private orderId: string;
    private timers: number[] = [];
    
    constructor(orderId: string) {
        this.orderId = orderId;
        this._state = new CreatedState();
    }
    
    get state(): IState { return this._state; }
    
    set state(newState: IState) {
        const oldState = this._state.getName();
        
        // Limpiar timer del estado actual si tiene
        if (this._state.getNextTransition) {
            this._state.getNextTransition();
        }
        
        this._state = newState;
        this.onStateChange(oldState, newState.getName());
        
        // Ejecutar handle del nuevo estado
        this._state.handle(this);
    }
    
    // Métodos de transición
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
            
            // Limpiar todos los timers activos
            if (this._state.getNextTransition) {
                this._state.getNextTransition();
            }
            
            console.log(`⚠️ Cancelando pedido: ${reason}`);
            this.state = new CancelledState(reason);
        }
    }
    
    private onStateChange(oldState: string, newState: string): void {
        updateUI(this._state);
        addToHistory(oldState, newState);
        updateTimerDisplay(this._state);
    }
}

// ==========================================
// CONEXIÓN CON LA INTERFAZ DE USUARIO (UI)
// ==========================================

let order: OrderContext;
let countdownInterval: number | null = null;

function initializeApp(): void {
    order = new OrderContext("ORDER-001");
    updateUI(order.state);
    updateTimerDisplay(order.state);
    
    // Iniciar el proceso automático
    console.log("🚀 Iniciando proceso automático del pedido...");
    order.state.handle(order);
}

function updateUI(state: IState): void {
    // Actualizar texto del estado
    const estadoElement = document.getElementById('estadoActual');
    if (estadoElement) {
        estadoElement.textContent = state.getName();
    }
    
    // Actualizar icono
    const iconoElement = document.getElementById('iconoEstado');
    if (iconoElement) {
        iconoElement.textContent = state.getIcon();
    }
    
    // Actualizar barra de progreso
    updateProgressBar(state);
    
    // Mostrar motivo de cancelación si existe
    const motivoElement = document.getElementById('motivoCancelacion');
    if (motivoElement) {
        if (state instanceof CancelledState) {
            const cancelledState = state as CancelledState;
            motivoElement.textContent = `Motivo: ${cancelledState.getName().replace('Cancelado - ', '')}`;
            motivoElement.style.display = 'block';
        } else {
            motivoElement.style.display = 'none';
        }
    }
    
    // Mostrar/ocultar botón de cancelar
    const btnCancelar = document.getElementById('btnCancelar');
    const motivoContainer = document.getElementById('motivoContainer');
    
    if (btnCancelar) {
        if (state instanceof DeliveredState || state instanceof CancelledState) {
            btnCancelar.style.display = 'none';
            if (motivoContainer) motivoContainer.style.display = 'none';
        } else {
            btnCancelar.style.display = 'inline-block';
        }
    }
}

function updateProgressBar(state: IState): void {
    const steps = [
        { id: 'stepCreado', stateClass: CreatedState },
        { id: 'stepConfirmado', stateClass: ConfirmedState },
        { id: 'stepPreparando', stateClass: PreparingState },
        { id: 'stepListo', stateClass: ReadyForPickupState },
        { id: 'stepCamino', stateClass: InTransitState },
        { id: 'stepEntregado', stateClass: DeliveredState }
    ];
    
    let completed = true;
    
    steps.forEach(step => {
        const element = document.getElementById(step.id);
        if (!element) return;
        
        // Limpiar clases anteriores
        element.classList.remove('active', 'completed', 'cancelled');
        
        if (state instanceof CancelledState) {
            element.classList.add('cancelled');
        } else if (state instanceof step.stateClass && completed) {
            element.classList.add('active');
            completed = false;
        } else if (completed) {
            element.classList.add('completed');
        }
        
        // Si estamos en este estado, los siguientes no están completados
        if (state instanceof step.stateClass) {
            completed = false;
        }
    });
}

function updateTimerDisplay(state: IState): void {
    const timerElement = document.getElementById('timerDisplay');
    if (!timerElement) return;
    
    // Limpiar intervalo anterior
    if (countdownInterval) {
        clearInterval(countdownInterval);
        countdownInterval = null;
    }
    
    // Solo mostrar timer para estados que no son finales
    if (state instanceof DeliveredState) {
        timerElement.textContent = "✅ ¡Pedido completado!";
        timerElement.className = "timer completed";
    } else if (state instanceof CancelledState) {
        timerElement.textContent = "❌ Pedido cancelado";
        timerElement.className = "timer cancelled";
    } else if (state instanceof CreatedState) {
        timerElement.textContent = "⏱️ Esperando confirmación...";
        timerElement.className = "timer active";
    } else if (state instanceof ConfirmedState) {
        timerElement.textContent = "⏱️ Restaurante preparando...";
        timerElement.className = "timer active";
    } else if (state instanceof PreparingState) {
        timerElement.textContent = "⏱️ Cocinando tu pedido...";
        timerElement.className = "timer active";
    } else if (state instanceof ReadyForPickupState) {
        timerElement.textContent = "⏱️ Buscando repartidor...";
        timerElement.className = "timer active";
    } else if (state instanceof InTransitState) {
        timerElement.textContent = "⏱️ Repartidor en camino...";
        timerElement.className = "timer active";
    }
}

function addToHistory(oldState: string, newState: string): void {
    const historyElement = document.getElementById('historial');
    if (!historyElement) return;
    
    const historyItem = document.createElement('div');
    historyItem.className = 'history-item';
    
    const timestamp = new Date().toLocaleTimeString();
    historyItem.textContent = `[${timestamp}] ${oldState} → ${newState}`;
    
    if (newState.includes('Cancelado')) {
        historyItem.classList.add('cancelled');
    } else if (newState === 'Entregado') {
        historyItem.classList.add('delivered');
    }
    
    historyElement.insertBefore(historyItem, historyElement.firstChild);
}

function cancelarPedido(): void {
    const motivoInput = document.getElementById('motivoInput') as HTMLInputElement;
    const motivo = motivoInput ? motivoInput.value.trim() : '';
    
    if (motivo === '') {
        alert('Por favor, escribe un motivo para cancelar el pedido.');
        return;
    }
    
    if (order) {
        order.cancelar(motivo);
        
        // Ocultar el contenedor de motivo
        const motivoContainer = document.getElementById('motivoContainer');
        if (motivoContainer) motivoContainer.style.display = 'none';
    }
}

// ==========================================
// EVENT LISTENERS (Conexión HTML ↔ TypeScript)
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    
    // Botón cancelar
    document.getElementById('btnCancelar')?.addEventListener('click', () => {
        const motivoContainer = document.getElementById('motivoContainer');
        if (motivoContainer) {
            motivoContainer.style.display = 'block';
            const motivoInput = document.getElementById('motivoInput') as HTMLInputElement;
            if (motivoInput) {
                motivoInput.value = '';
                motivoInput.focus();
            }
        }
    });
    
    // Botón confirmar cancelación
    document.getElementById('btnConfirmarCancelacion')?.addEventListener('click', cancelarPedido);
    
    // Permitir cancelar con Enter en el input
    document.getElementById('motivoInput')?.addEventListener('keypress', (e: KeyboardEvent) => {
        if (e.key === 'Enter') {
            cancelarPedido();
        }
    });
    
    // Botón reiniciar
    document.getElementById('btnReiniciar')?.addEventListener('click', () => {
        order = new OrderContext("ORDER-001");
        updateUI(order.state);
        updateTimerDisplay(order.state);
        
        const historyElement = document.getElementById('historial');
        if (historyElement) historyElement.innerHTML = '';
        
        const motivoContainer = document.getElementById('motivoContainer');
        if (motivoContainer) motivoContainer.style.display = 'none';
        
        const motivoElement = document.getElementById('motivoCancelacion');
        if (motivoElement) motivoElement.style.display = 'none';
        
        console.log("🔄 Pedido reiniciado. Comenzando nuevo proceso automático...");
        order.state.handle(order);
    });
});