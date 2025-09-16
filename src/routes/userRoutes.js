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

/**
 * @openapi
 * /api/user/register:
 *   post:
 *     summary: Registrar un nuevo usuario
 *     tags: [User]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstName
 *               - lastName
 *               - email
 *               - password
 *               - phone
 *               - sex
 *               - document
 *               - documentType
 *               - birthdate
 *             properties:
 *               firstName:
 *                 type: string
 *                 example: Juan
 *               lastName:
 *                 type: string
 *                 example: Pérez
 *               email:
 *                 type: string
 *                 example: juan@example.com
 *               password:
 *                 type: string
 *                 example: 123456
 *               phone:
 *                 type: string
 *                 example: "3001234567"
 *               sex:
 *                 type: string
 *                 example: M
 *               document:
 *                 type: string
 *                 example: "12345678"
 *               documentType:
 *                 type: string
 *                 example: CC
 *               birthdate:
 *                 type: string
 *                 example: 1995-05-20
 *     responses:
 *       200:
 *         description: Usuario creado exitosamente
 *       202:
 *         description: Correo ya registrado
 *       203:
 *         description: Faltan campos
 */

/**
 * @openapi
 * /api/user/verify-account:
 *   post:
 *     summary: Verificar cuenta con código enviado al correo
 *     tags: [User]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - code
 *             properties:
 *               email:
 *                 type: string
 *                 example: juan@example.com
 *               code:
 *                 type: string
 *                 example: "12345"
 *     responses:
 *       200:
 *         description: Cuenta activada correctamente
 *       203:
 *         description: Código incorrecto
 */

/**
 * @openapi
 * /api/user/login:
 *   post:
 *     summary: Iniciar sesión de usuario
 *     tags: [User]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: juan@example.com
 *               password:
 *                 type: string
 *                 example: 123456
 *     responses:
 *       200:
 *         description: Login exitoso (devuelve token y datos de usuario)
 *       203:
 *         description: Credenciales inválidas
 *       403:
 *         description: Cuenta no activada
 */

/**
 * @openapi
 * /api/user/recovery-password:
 *   post:
 *     summary: Enviar código de recuperación de contraseña al correo
 *     tags: [User]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 example: usuario@correo.com
 *     responses:
 *       200:
 *         description: Código enviado correctamente
 *       203:
 *         description: Correo no encontrado
 *       500:
 *         description: Error interno del servidor
 */

/**
 * @openapi
 * /api/user/update-password:
 *   post:
 *     summary: Actualizar contraseña con código de verificación
 *     tags: [User]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               code_confirm_pass:
 *                 type: string
 *               newPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Contraseña actualizada correctamente
 *       203:
 *         description: Código incorrecto
 *       404:
 *         description: Correo no encontrado
 */

/**
 * @openapi
 * /api/user/update-password-token/{userId}:
 *   post:
 *     summary: Actualizar contraseña con token de autenticación
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: userId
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
 *               email:
 *                 type: string
 *               newPassword:
 *                 type: string
 *               confirmNewPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Contraseña actualizada correctamente
 *       403:
 *         description: Sin permisos o email no coincide
 *       404:
 *         description: Usuario no encontrado
 */

/**
 * @openapi
 * /api/user/update/{userId}/user:
 *   post:
 *     summary: Actualizar datos del usuario
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: userId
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
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               phone:
 *                 type: string
 *               sex:
 *                 type: string
 *     responses:
 *       200:
 *         description: Datos actualizados correctamente
 *       403:
 *         description: Sin permisos
 *       404:
 *         description: Usuario no encontrado
 */

/**
 * @openapi
 * /api/user/update/{userId}/role/{adminId}:
 *   post:
 *     summary: Actualizar rol de un usuario (solo admin)
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: adminId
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
 *               roles:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *                     value:
 *                       type: string
 *                 example:
 *                   - name: Admin
 *                     value: "2"
 *     responses:
 *       200:
 *         description: Rol actualizado
 *       203:
 *         description: Sin permisos
 *       404:
 *         description: Usuario o admin no encontrado
 */

/**
 * @openapi
 * /api/user/account/{userId}/delete:
 *   post:
 *     summary: Eliminar cuenta de usuario
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Cuenta eliminada correctamente
 *       203:
 *         description: Sin permisos
 *       404:
 *         description: Usuario no encontrado
 */

/**
 * @openapi
 * /api/user/getAll/{adminId}/{pag}/{perpage}:
 *   post:
 *     summary: Obtener todos los usuarios (solo admin)
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: adminId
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
 *                 example: 0
 *               limit:
 *                 type: integer
 *                 example: 10
 *     responses:
 *       200:
 *         description: Lista de usuarios cargada correctamente
 *       203:
 *         description: Sin permisos
 *       404:
 *         description: Admin no encontrado
 */
