import { Router } from "express";
import { Token } from "../middleware/tools/Token";
import { Paginate } from "../middleware/tools/Paginate";
import {
  listMyBuy,
  listMySale,
  shoppingCart,
  updateCartQuantity,
} from "../controllers/cartsController";
const router = Router();

router.post("/agregate/:productId/cart", Token, shoppingCart);

router.post("/:productId/cart/:cartId", Token, updateCartQuantity);

router.post("/list-my-buy/:pag?/:perpage?", Paginate, Token, listMyBuy);

router.post("/list-my-sale/:pag?/:perpage?", Paginate, Token, listMySale);

export default router;

/**
 * @openapi
 * /api/cart/agregate/{productId}/cart:
 *   post:
 *     summary: Agregar producto al carrito
 *     tags: [Cart]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del producto
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               cantBuy:
 *                 type: integer
 *                 example: 2
 *               sizes:
 *                 type: object
 *                 example: { talla: "M", color: "Rojo" }
 *     responses:
 *       200:
 *         description: Producto agregado/actualizado en el carrito
 *       203:
 *         description: Stock insuficiente o cantidad inválida
 *       404:
 *         description: Producto no encontrado
 */

/**
 * @openapi
 * /api/cart/{productId}/cart/{cartId}:
 *   post:
 *     summary: Actualizar cantidad de un producto en el carrito
 *     tags: [Cart]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: cartId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               action:
 *                 type: string
 *                 enum: [increase, decrease]
 *                 example: increase
 *     responses:
 *       200:
 *         description: Carrito actualizado
 *       400:
 *         description: Acción inválida
 *       404:
 *         description: Carrito o producto no encontrado
 */

/**
 * @openapi
 * /api/cart/list-my-buy:
 *   post:
 *     summary: Listar mis compras
 *     tags: [Cart]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               skippag:
 *                 type: integer
 *                 example: 0
 *               limit:
 *                 type: integer
 *                 example: 10
 *     responses:
 *       200:
 *         description: Lista de compras
 *       203:
 *         description: Error al cargar compras
 */

/**
 * @openapi
 * /api/cart/list-my-sale:
 *   post:
 *     summary: Listar mis ventas
 *     tags: [Cart]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               skippag:
 *                 type: integer
 *                 example: 0
 *               limit:
 *                 type: integer
 *                 example: 10
 *     responses:
 *       200:
 *         description: Lista de ventas
 *       203:
 *         description: Error al cargar ventas
 */
