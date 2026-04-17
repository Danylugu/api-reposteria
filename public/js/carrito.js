document.addEventListener("DOMContentLoaded", () => {

    // ==============================
    // REDIRECCIONAR AL CARRITO
    // ==============================
    const btnCarrito = document.getElementById("carrito-btn");
    if (btnCarrito) {
        btnCarrito.addEventListener("click", () => {
            window.location.href = "carrito.html";
        });
    }

    function cargarCarrito() {
        return JSON.parse(localStorage.getItem("carrito")) || [];
    }

    function guardarCarrito(carrito) {
        localStorage.setItem("carrito", JSON.stringify(carrito));
    }

    function agregarAlCarrito(producto) {
        let carrito = cargarCarrito();
        let existente = carrito.find(p => p.id === producto.id);

        if (existente) {
            existente.cantidad++;
        } else {
            producto.cantidad = 1;
            carrito.push(producto);
        }

        guardarCarrito(carrito);
        actualizarContador();
    }

    function actualizarContador() {
        const carrito = cargarCarrito();
        const total = carrito.reduce((acc, prod) => acc + prod.cantidad, 0);

        const countSpan = document.getElementById("carrito-count");
        if (countSpan) {
            countSpan.textContent = total;
        }
    }

    const botones = document.querySelectorAll(".btn-agregar");
    botones.forEach(boton => {
        boton.addEventListener("click", () => {
            const card = boton.closest(".producto");
            const producto = {
                id: card.dataset.id,
                name: card.dataset.name,
                price: parseFloat(card.dataset.price),
                image: card.dataset.image
            };
            agregarAlCarrito(producto);
        });
    });

    actualizarContador();



    // ==============================
    // TABLA DEL CARRITO
    // ==============================
    function cargarCarritoEnTabla() {
        const carrito = cargarCarrito();
        const tabla = document.querySelector("#tablaCarrito tbody");

        if (!tabla) return;

        tabla.innerHTML = "";

        let totalGeneral = 0;

        carrito.forEach((item, index) => {
            const total = item.price * item.cantidad;
            totalGeneral += total;

            tabla.innerHTML += `
                <tr>
                    <td><img src="${item.image}"></td>
                    <td>${item.name}</td>
                    <td>$${item.price}</td>
                    <td>
                        <button class="btn-menos" onclick="cambiarCantidad(${index}, -1)">-</button>
                        ${item.cantidad}
                        <button class="btn-mas" onclick="cambiarCantidad(${index}, 1)">+</button>
                    </td>
                    <td>$${total.toFixed(2)}</td>
                    <td><button class="btn-eliminar" onclick="eliminar(${index})">X</button></td>
                </tr>
            `;
        });

        const totalFinal = document.getElementById("totalFinal");
        if (totalFinal) {
            totalFinal.textContent = "$" + totalGeneral.toFixed(2);
        }

        const contador = document.getElementById("carrito-count");
        if (contador) {
            contador.textContent = carrito.reduce((s, i) => s + i.cantidad, 0);
        }
    }

    window.cambiarCantidad = function(i, delta) {
        let carrito = cargarCarrito();
        carrito[i].cantidad += delta;

        if (carrito[i].cantidad <= 0) carrito.splice(i, 1);

        guardarCarrito(carrito);
        cargarCarritoEnTabla();
        actualizarContador();
    }

    window.eliminar = function(i) {
        let carrito = cargarCarrito();
        carrito.splice(i, 1);
        guardarCarrito(carrito);
        cargarCarritoEnTabla();
        actualizarContador();
    }



    // ==============================
    // BOTÓN PAGAR (con validación)
    // ==============================
    const btnPagar = document.getElementById("btn-pagar");

    if (btnPagar) {
        btnPagar.addEventListener("click", async () => {

            const carrito = cargarCarrito();

            if (carrito.length === 0) {
                alert("El carrito está vacío.");
                return;
            }

            const pedido = {
                total: carrito.reduce((s, p) => s + (p.price * p.cantidad), 0),
                items: carrito.map(p => ({
                    id: p.id,
                    name: p.name,
                    price: p.price,
                    quantity: p.cantidad,
                    image: p.image || null
                }))
            };

            console.log("ENVIANDO PEDIDO:", pedido);

            try {
                const response = await fetch("http://localhost:3000/api/pedidos", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(pedido)
                });

                const data = await response.json();
                console.log("Respuesta del servidor:", data);

                if (data.pedidoId) {
                    alert("Pedido guardado exitosamente 🎉");
                    localStorage.removeItem("carrito");
                    window.location.href = "index.html";
                } else {
                    alert("Error al guardar: " + data.error);
                }

            } catch (error) {
                console.error("Error al enviar pedido:", error);
                alert("No se pudo enviar el pedido.");
            }
        });
    }



    // ==============================
    // SI ESTOY EN carrito.html
    // ==============================
    cargarCarritoEnTabla();

});
