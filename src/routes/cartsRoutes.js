import { Router } from "express";
import { Token } from "../middleware/tools/Token";
import { Paginate } from "../middleware/tools/Paginate";
import {
  shoppingCart,
  updateCartQuantity,
} from "../controllers/cartsController";
const router = Router();

router.post("/agregate/:productId/cart", Token, shoppingCart);

router.post("/:productId/cart/:cartId", Token, updateCartQuantity);

export default router;
