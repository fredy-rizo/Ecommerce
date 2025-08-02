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
