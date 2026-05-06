import { OrderContext } from './OrderContext';
import { CreatedState } from './states/CreatedState';
import { ConfirmedState } from './states/ConfirmedState';
import { PreparingState } from './states/PreparingState';
import { ReadyForPickupState } from './states/ReadyForPickupState';
import { InTransitState } from './states/InTransitState';
import { DeliveredState } from './states/DeliveredState';
import { CancelledState } from './states/CancelledState';
export class UIManager {
    constructor(order) {
        this.pedidoIniciado = false;
        this.order = order;
        this.setupEventListeners();
    }
    getOrder() {
        return this.order;
    }
    iniciarPedido() {
        if (!this.pedidoIniciado) {
            this.pedidoIniciado = true;
            console.log("🚀 ¡Pedido iniciado! Comenzando proceso automático...");
            // Mostrar estado inicial
            this.updateUI(this.order.state);
            this.updateTimerDisplay(this.order.state);
            // Ocultar botón de inicio, mostrar botón de cancelar
            const btnIniciar = document.getElementById('btnIniciarPedido');
            const btnCancelar = document.getElementById('btnCancelar');
            const btnReiniciar = document.getElementById('btnReiniciar');
            if (btnIniciar)
                btnIniciar.style.display = 'none';
            if (btnCancelar)
                btnCancelar.style.display = 'inline-block';
            if (btnReiniciar)
                btnReiniciar.style.display = 'inline-block';
            // Iniciar el flujo automático
            this.order.state.handle(this.order);
        }
    }
    updateUI(state) {
        const estadoElement = document.getElementById('estadoActual');
        if (estadoElement)
            estadoElement.textContent = state.getName();
        const iconoElement = document.getElementById('iconoEstado');
        if (iconoElement)
            iconoElement.textContent = state.getIcon();
        this.updateProgressBar(state);
        this.updateTimerDisplay(state);
        const motivoElement = document.getElementById('motivoCancelacion');
        if (motivoElement) {
            if (state instanceof CancelledState) {
                motivoElement.textContent = `Motivo: ${state.getName().replace('Cancelado - ', '')}`;
                motivoElement.style.display = 'block';
            }
            else {
                motivoElement.style.display = 'none';
            }
        }
        // Controlar visibilidad de botones según estado
        const btnCancelar = document.getElementById('btnCancelar');
        const motivoContainer = document.getElementById('motivoContainer');
        if (btnCancelar) {
            if (state instanceof DeliveredState || state instanceof CancelledState) {
                btnCancelar.style.display = 'none';
                if (motivoContainer)
                    motivoContainer.style.display = 'none';
            }
            else if (this.pedidoIniciado) {
                btnCancelar.style.display = 'inline-block';
            }
        }
    }
    updateProgressBar(state) {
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
            if (!element)
                return;
            element.classList.remove('active', 'completed', 'cancelled');
            if (state instanceof CancelledState) {
                element.classList.add('cancelled');
            }
            else if (state instanceof step.stateClass && completed) {
                element.classList.add('active');
                completed = false;
            }
            else if (completed) {
                element.classList.add('completed');
            }
            if (state instanceof step.stateClass)
                completed = false;
        });
    }
    updateTimerDisplay(state) {
        const timerElement = document.getElementById('timerDisplay');
        if (!timerElement)
            return;
        if (!this.pedidoIniciado) {
            timerElement.textContent = "🛑 Esperando iniciar pedido...";
            timerElement.className = "timer waiting";
        }
        else if (state instanceof DeliveredState) {
            timerElement.textContent = "✅ ¡Pedido completado!";
            timerElement.className = "timer completed";
        }
        else if (state instanceof CancelledState) {
            timerElement.textContent = "❌ Pedido cancelado";
            timerElement.className = "timer cancelled";
        }
        else if (state instanceof CreatedState) {
            timerElement.textContent = "⏱️ Esperando confirmación...";
            timerElement.className = "timer active";
        }
        else if (state instanceof ConfirmedState) {
            timerElement.textContent = "⏱️ Restaurante preparando...";
            timerElement.className = "timer active";
        }
        else if (state instanceof PreparingState) {
            timerElement.textContent = "⏱️ Cocinando tu pedido...";
            timerElement.className = "timer active";
        }
        else if (state instanceof ReadyForPickupState) {
            timerElement.textContent = "⏱️ Buscando repartidor...";
            timerElement.className = "timer active";
        }
        else if (state instanceof InTransitState) {
            timerElement.textContent = "⏱️ Repartidor en camino...";
            timerElement.className = "timer active";
        }
    }
    addToHistory(oldState, newState) {
        const historyElement = document.getElementById('historial');
        if (!historyElement)
            return;
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        const timestamp = new Date().toLocaleTimeString();
        historyItem.textContent = `[${timestamp}] ${oldState} → ${newState}`;
        if (newState.includes('Cancelado'))
            historyItem.classList.add('cancelled');
        else if (newState === 'Entregado')
            historyItem.classList.add('delivered');
        historyElement.insertBefore(historyItem, historyElement.firstChild);
    }
    reiniciarTodo() {
        // Limpiar historial
        const historyElement = document.getElementById('historial');
        if (historyElement)
            historyElement.innerHTML = '';
        // Ocultar motivo
        const motivoElement = document.getElementById('motivoCancelacion');
        if (motivoElement)
            motivoElement.style.display = 'none';
        // Ocultar contenedor de cancelación
        const motivoContainer = document.getElementById('motivoContainer');
        if (motivoContainer)
            motivoContainer.style.display = 'none';
        // Resetear estado
        this.pedidoIniciado = false;
        this.order = new OrderContext("ORDER-001");
        // Mostrar botón de inicio, ocultar cancelar
        const btnIniciar = document.getElementById('btnIniciarPedido');
        const btnCancelar = document.getElementById('btnCancelar');
        if (btnIniciar)
            btnIniciar.style.display = 'inline-block';
        if (btnCancelar)
            btnCancelar.style.display = 'none';
        // Actualizar UI
        this.updateUI(this.order.state);
        this.updateTimerDisplay(this.order.state);
        // Limpiar barra de progreso
        const steps = ['stepCreado', 'stepConfirmado', 'stepPreparando', 'stepListo', 'stepCamino', 'stepEntregado'];
        steps.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.classList.remove('active', 'completed', 'cancelled');
            }
        });
        console.log("🔄 Sistema reiniciado. Esperando nuevo pedido...");
    }
    cancelarPedido() {
        const motivoInput = document.getElementById('motivoInput');
        const motivo = motivoInput ? motivoInput.value.trim() : '';
        if (motivo === '') {
            alert('Por favor, escribe un motivo para cancelar el pedido.');
            return;
        }
        this.order.cancelar(motivo);
        const motivoContainer = document.getElementById('motivoContainer');
        if (motivoContainer)
            motivoContainer.style.display = 'none';
    }
    setupEventListeners() {
        window.addEventListener('stateChange', ((event) => {
            const { oldState, newState, state } = event.detail;
            this.updateUI(state);
            this.addToHistory(oldState, newState);
        }));
    }
}
export function setupGlobalEvents(uiManager) {
    document.addEventListener('DOMContentLoaded', () => {
        var _a, _b, _c, _d, _e;
        // Mostrar estado inicial
        uiManager.updateUI(uiManager.getOrder().state);
        uiManager.updateTimerDisplay(uiManager.getOrder().state);
        // Configurar botón de inicio
        (_a = document.getElementById('btnIniciarPedido')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', () => {
            uiManager.iniciarPedido();
        });
        // Configurar botón cancelar
        (_b = document.getElementById('btnCancelar')) === null || _b === void 0 ? void 0 : _b.addEventListener('click', () => {
            const motivoContainer = document.getElementById('motivoContainer');
            if (motivoContainer) {
                motivoContainer.style.display = 'block';
                const motivoInput = document.getElementById('motivoInput');
                if (motivoInput) {
                    motivoInput.value = '';
                    motivoInput.focus();
                }
            }
        });
        // Configurar botón confirmar cancelación
        (_c = document.getElementById('btnConfirmarCancelacion')) === null || _c === void 0 ? void 0 : _c.addEventListener('click', () => {
            const motivoInput = document.getElementById('motivoInput');
            const motivo = motivoInput ? motivoInput.value.trim() : '';
            if (motivo === '') {
                alert('Por favor, escribe un motivo para cancelar el pedido.');
                return;
            }
            uiManager.getOrder().cancelar(motivo);
            const motivoContainer = document.getElementById('motivoContainer');
            if (motivoContainer)
                motivoContainer.style.display = 'none';
        });
        // Permitir cancelar con Enter
        (_d = document.getElementById('motivoInput')) === null || _d === void 0 ? void 0 : _d.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const motivoInput = document.getElementById('motivoInput');
                const motivo = motivoInput ? motivoInput.value.trim() : '';
                if (motivo === '') {
                    alert('Por favor, escribe un motivo para cancelar el pedido.');
                    return;
                }
                uiManager.getOrder().cancelar(motivo);
                const motivoContainer = document.getElementById('motivoContainer');
                if (motivoContainer)
                    motivoContainer.style.display = 'none';
            }
        });
        // Configurar botón reiniciar
        (_e = document.getElementById('btnReiniciar')) === null || _e === void 0 ? void 0 : _e.addEventListener('click', () => {
            uiManager.reiniciarTodo();
        });
    });
}
