import { Router } from "express";
import { login, register, verifyAccounts } from "../controllers/authController";
import {
  accountDelete,
  getAllUsers,
  recoverPassword,
  updateUser,
  updatePassword,
  updateRole,
  updatePasswordWithToken,
} from "../controllers/userController";
import { Token } from "../middleware/tools/Token";
import { Paginate } from "../middleware/tools/Paginate";
const router = Router();

router.post("/register", register);

router.post("/verify-account", verifyAccounts);

router.post("/login", login);

router.post("/recovery-password", recoverPassword);

router.post("/update-password", updatePassword);

router.post("/update-password-token/:userId", Token, updatePasswordWithToken);

router.post("/update/:userId/user", Token, updateUser);

router.post("/update/:userId/role/:adminId", Token, updateRole);

router.post("/account/:userId/delete", Token, accountDelete);

router.post("/getAll/:adminId/:pag?/:perpage?", Paginate, getAllUsers);

export default router;
