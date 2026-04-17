// ======================================
// GUARDAR PEDIDO (ADAPTADO A TU TABLA)
// ======================================
const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();   // ← ESTA LÍNEA ES LA QUE TE FALTA

app.use(cors());
app.use(express.json());

app.post("/api/pedidos", async (req, res) => {
    try {
        console.log("REQ BODY RECIBIDO ↓↓↓");
        console.log("BODY COMPLETO:", JSON.stringify(req.body, null, 2));


        const { total, items } = req.body;

        // Validar que items exista y sea un array
        if (!Array.isArray(items)) {
            console.error("ERROR: 'items' NO ES UN ARREGLO");
            return res.status(400).json({
                error: "'items' debe ser un arreglo"
            });
        }

        // Insertar pedido (fecha con NOW())
        const result = await pool.query(
            "INSERT INTO pedidos (fecha, total) VALUES (NOW(), $1) RETURNING id",
            [total]
        );

        const pedidoId = result.rows[0].id;

        // Insertar detalle de pedido
        for (const item of items) {
            await pool.query(
                `INSERT INTO pedido_detalle 
                (pedido_id, producto_id, nombre, precio, cantidad, imagen) 
                VALUES ($1, $2, $3, $4, $5, $6)`,
                [
                    pedidoId,
                    item.id || null,
                    item.name,
                    item.price,
                    item.quantity,
                    item.image || null
                ]
            );
        }

      res.json({ message: "Pedido guardado", pedidoId });

    } catch (err) {
        console.error("ERROR AL GUARDAR PEDIDO ↓↓↓");
        console.error(err);
        res.status(500).json({ error: "Error al guardar el pedido" });
    }
});

// ======================================
// INICIAR SERVIDOR
// ======================================
app.listen(3000, () => {
    console.log("Servidor backend corriendo en http://localhost:3000");
});
