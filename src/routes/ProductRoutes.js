import { Paginate } from "../middleware/tools/Paginate";
import { Router } from "express";
import { Token } from "../middleware/tools/Token";
import path from "path";
import multer from "multer";
import {
  GetAllProduct,
  getProductId,
  GetSearchProduct,
  agregate,
  productDelete,
  productEdit,
  getPropProduct,
} from "../controllers/ProductController";
const router = Router();

const storage = multer.diskStorage({
  destination: path.join("storage/product"),
  filename: (req, file, cb) => {
    cb(null, Math.floor(Math.random() * 50) + file.originalname);
  },
});

const upload = multer({ storage }).fields([
  { name: "imageUrlIp", maxCount: 1 },
  { name: "imageUrlMn", maxCount: 1 },
  { name: "imageUrlIdz", maxCount: 1 },
  { name: "imageUrlIc", maxCount: 1 },
]);

router.post("/agregate", Token, upload, agregate);

router.post("/update/:productId/product", Token, upload, productEdit);

router.post(
  "/search-product/:query/:pag?/:perpage?",
  Paginate,
  GetSearchProduct
);

router.post("/get-all-product/:pag?/:perpage?", Paginate, GetAllProduct);

router.post("/get/:productId/productId", getProductId);

router.post(
  "/my-products/:userId/:pag?/:perpage?",
  Token,
  Paginate,
  getPropProduct
);

router.post("/remove/:productId", Token, productDelete);

export default router;

/**
 * @openapi
 * /api/product/agregate:
 *   post:
 *     summary: Crear un nuevo producto
 *     tags: [Product]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               sizes:
 *                 type: string
 *               price:
 *                 type: number
 *               minCant:
 *                 type: number
 *               imageUrlIp:
 *                 type: string
 *                 format: binary
 *               imageUrlMn:
 *                 type: string
 *                 format: binary
 *               imageUrlIdz:
 *                 type: string
 *                 format: binary
 *               imageUrlIc:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Producto creado correctamente
 *       203:
 *         description: Sin permisos
 *       500:
 *         description: Error interno
 */

/**
 * @openapi
 * /api/product/update/{productId}/product:
 *   post:
 *     summary: Editar un producto
 *     tags: [Product]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               sizes:
 *                 type: string
 *               price:
 *                 type: number
 *               discount:
 *                 type: number
 *               minCant:
 *                 type: number
 *               imageUrlIp:
 *                 type: string
 *                 format: binary
 *               imageUrlMn:
 *                 type: string
 *                 format: binary
 *               imageUrlIdz:
 *                 type: string
 *                 format: binary
 *               imageUrlIc:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Producto actualizado
 *       203:
 *         description: Sin permisos
 *       404:
 *         description: Producto no encontrado
 */

/**
 * @openapi
 * /api/product/search-product/{query}/{pag}/{perpage}:
 *   post:
 *     summary: Buscar productos por título
 *     tags: [Product]
 *     parameters:
 *       - in: path
 *         name: query
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: pag
 *         required: false
 *         schema:
 *           type: integer
 *       - in: path
 *         name: perpage
 *         required: false
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               skippag:
 *                 type: integer
 *               limit:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Lista de productos encontrados
 *       500:
 *         description: Error interno
 */

/**
 * @openapi
 * /api/product/get-all-product/{pag}/{perpage}:
 *   post:
 *     summary: Obtener todos los productos
 *     tags: [Product]
 *     parameters:
 *       - in: path
 *         name: pag
 *         required: false
 *         schema:
 *           type: integer
 *       - in: path
 *         name: perpage
 *         required: false
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               skippag:
 *                 type: integer
 *               limit:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Lista de todos los productos
 *       500:
 *         description: Error interno
 */

/**
 * @openapi
 * /api/product/get/{productId}/productId:
 *   post:
 *     summary: Obtener producto por ID
 *     tags: [Product]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Producto encontrado
 *       404:
 *         description: Producto no encontrado
 */

/**
 * @openapi
 * /api/product/my-products/{userId}/{pag}/{perpage}:
 *   post:
 *     summary: Obtener productos del usuario
 *     tags: [Product]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: pag
 *         required: false
 *         schema:
 *           type: integer
 *       - in: path
 *         name: perpage
 *         required: false
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               skippag:
 *                 type: integer
 *               limit:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Lista de productos del usuario
 *       500:
 *         description: Error interno
 */

/**
 * @openapi
 * /api/product/remove/{productId}:
 *   post:
 *     summary: Eliminar un producto
 *     tags: [Product]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Producto eliminado
 *       203:
 *         description: Sin permisos
 *       404:
 *         description: Producto no encontrado
 */
