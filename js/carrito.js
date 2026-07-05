// --- LÓGICA DEL CARRITO DE COMPRAS - GAMESHOP ---

// 1. Inicialización del estado del carrito usando LocalStorage
let cart = JSON.parse(localStorage.getItem('gameshop_cart')) || [];

// 2. Simulación de Sesión de Usuario usando SessionStorage
if (!sessionStorage.getItem('active_user')) {
    sessionStorage.setItem('active_user', 'Cristian'); 
}

// Elementos del DOM
const cartCounter = document.getElementById('cart-counter');
const cartIconTrigger = document.getElementById('cart-icon-trigger');
const cartModal = document.getElementById('cart-modal');
const closeModalBtn = document.getElementById('close-modal');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartTotalValue = document.getElementById('cart-total-value');
const btnEmptyCart = document.getElementById('btn-empty-cart');
const btnCheckout = document.getElementById('btn-checkout'); // Botón Finalizar Compra
const cartModalFooter = document.querySelector('.cart-modal-footer'); // Contenedor de botones del footer
const userWelcomeSpan = document.getElementById('user-welcome');

// Al cargar el documento, renderizamos el estado inicial
document.addEventListener('DOMContentLoaded', () => {
    updateCartUI();
    displayUserSession();
    setupEventListeners();
});

// Configurar los escuchadores de eventos
function setupEventListeners() {
    // Escuchar clicks en los botones de "Agregar al Carrito"
    const addButtons = document.querySelectorAll('.btn-add-cart');
    addButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const id = e.target.getAttribute('data-id');
            const name = e.target.getAttribute('data-name');
            const price = parseFloat(e.target.getAttribute('data-price'));
            const img = e.target.getAttribute('data-img');
            
            addProductToCart(id, name, price, img);
        });
    });

    // Abrir modal del carrito
    cartIconTrigger.addEventListener('click', () => {
        resetModalStructure(); // Nos aseguramos de restaurar la estructura original por si veníamos de una compra exitosa
        renderCartModalItems();
        cartModal.style.display = 'block';
    });

    // Cerrar modal
    closeModalBtn.addEventListener('click', () => {
        cartModal.style.display = 'none';
    });

    // Cerrar modal si hace click fuera del cuadro blanco
    window.addEventListener('click', (e) => {
        if (e.target === cartModal) {
            cartModal.style.display = 'none';
        }
    });

    // Vaciar el carrito por completo
    btnEmptyCart.addEventListener('click', () => {
        cart = [];
        saveCartToLocalStorage();
        updateCartUI();
        renderCartModalItems();
    });

    // Evento para Finalizar Compra (MOSTRAR TICKET)
    btnCheckout.addEventListener('click', () => {
        if (cart.length === 0) {
            alert("Tu carrito está vacío. Agrega productos antes de finalizar la compra.");
            return;
        }
        showPurchaseTicket();
    });
}

// Muestra el nombre recuperado de SessionStorage en el Header
function displayUserSession() {
    const username = sessionStorage.getItem('active_user');
    if (username && userWelcomeSpan) {
        userWelcomeSpan.textContent = `¡Hola, ${username}!`;
    }
}

// Agregar un producto al array o aumentar su cantidad
function addProductToCart(id, name, price, img) {
    const existingProduct = cart.find(item => item.id === id);

    if (existingProduct) {
        existingProduct.quantity += 1;
    } else {
        cart.push({
            id: id,
            name: name,
            price: price,
            img: img,
            quantity: 1
        });
    }

    saveCartToLocalStorage();
    updateCartUI();
    
    alert(`"${name}" fue añadido a tu carrito.`);
}

// Guarda los cambios actuales en LocalStorage
function saveCartToLocalStorage() {
    localStorage.setItem('gameshop_cart', JSON.stringify(cart));
}

// Actualiza los contadores globales visibles en la interfaz
function updateCartUI() {
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCounter.textContent = totalItems;
}

// Renderiza la lista de items dentro del Modal
function renderCartModalItems() {
    cartItemsContainer.innerHTML = '';
    let totalValue = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p style="text-align:center; padding: 20px; color: #666;">El carrito está vacío</p>';
    } else {
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            totalValue += itemTotal;

            const itemRow = document.createElement('div');
            itemRow.classList.add('cart-item');
            itemRow.innerHTML = `
                <img src="${item.img}" alt="${item.name}">
                <div class="cart-item-info">
                    <p class="cart-item-title">${item.name}</p>
                    <p class="cart-item-price">$${item.price} x ${item.quantity}</p>
                </div>
                <button class="btn-remove-item" onclick="removeItemFromCart('${item.id}')">
                    <i class="fas fa-trash-alt"></i>
                </button>
            `;
            cartItemsContainer.appendChild(itemRow);
        });
    }
    
    cartTotalValue.textContent = totalValue;
}

// Función global para remover un item específico
window.removeItemFromCart = function(id) {
    cart = cart.filter(item => item.id !== id);
    saveCartToLocalStorage();
    updateCartUI();
    renderCartModalItems();
};

// --- NUEVA FUNCIÓN: GENERAR Y MOSTRAR TICKET DE COMPRA ---
function showPurchaseTicket() {
    // Calcular el total final antes de limpiar
    const finalTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const orderNumber = Math.floor(Math.random() * 90000) + 10000; // Número random de 5 dígitos
    const currentDate = new Date().toLocaleDateString('es-AR');

    // 1. Modificar el cuerpo del modal para simular el Ticket
    cartItemsContainer.innerHTML = `
        <div style="text-align: center; padding: 10px 0; color: #619D00; font-size: 1.2rem; font-weight: bold;">
            <i class="fas fa-check-circle" style="font-size: 2rem; margin-bottom: 10px;"></i>
            <p>¡Compra Procesada con Éxito!</p>
        </div>
        <div style="background-color: #f9f9f9; border: 1px dashed #ccc; padding: 15px; margin-top: 10px; font-family: monospace; color: #222;">
            <p style="text-align: center; font-weight: bold; margin-bottom: 10px; border-bottom: 1px solid #ddd; padding-bottom: 5px;">COMPROBANTE DE PAGO</p>
            <p><strong>Orden N°:</strong> #GS-${orderNumber}</p>
            <p><strong>Fecha:</strong> ${currentDate}</p>
            <p><strong>Cliente:</strong> ${sessionStorage.getItem('active_user') || 'Invitado'}</p>
            <hr style="border: 0; border-top: 1px dashed #ccc; margin: 10px 0;">
            <p style="font-size: 1.1rem; display: flex; justify-content: space-between;"><strong>Total Abonado:</strong> <span>$${finalTotal}</span></p>
            <p style="font-size: 0.8rem; color: #777; text-align: center; margin-top: 15px;">¡Gracias por confiar en GameShop!</p>
        </div>
    `;

    // 2. Modificar el footer del modal para remover los botones viejos y poner el de "Volver"
    cartModalFooter.innerHTML = `
        <button id="btn-return-shop" class="btn-checkout" style="width: 100%; margin-top: 10px;">Volver a la tienda</button>
    `;

    // 3. Vaciar el carrito y actualizar el localStorage y la burbuja del header
    cart = [];
    saveCartToLocalStorage();
    updateCartUI();

    // 4. Añadir evento al nuevo botón de Volver
    document.getElementById('btn-return-shop').addEventListener('click', () => {
        cartModal.style.display = 'none';
        resetModalStructure(); // Dejamos el modal como estaba originalmente para la próxima vez
    });
}

// Restaura los botones y vistas originales del modal para futuras compras
function resetModalStructure() {
    cartModalFooter.innerHTML = `
        <div class="total-price">Total: $<span id="cart-total-value">0</span></div>
        <button id="btn-empty-cart" class="btn-empty-cart">Vaciar Carrito</button>
        <button id="btn-checkout" class="btn-checkout">Finalizar Compra</button>
    `;
    // Re-asociamos los elementos del DOM que volvieron a crearse
    const newBtnEmpty = document.getElementById('btn-empty-cart');
    const newBtnCheckout = document.getElementById('btn-checkout');
    
    newBtnEmpty.addEventListener('click', () => {
        cart = [];
        saveCartToLocalStorage();
        updateCartUI();
        renderCartModalItems();
    });

    newBtnCheckout.addEventListener('click', () => {
        if (cart.length === 0) {
            alert("Tu carrito está vacío. Agrega productos antes de finalizar la compra.");
            return;
        }
        showPurchaseTicket();
    });
}