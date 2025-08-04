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
