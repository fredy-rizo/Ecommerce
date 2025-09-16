import { encryptPassword, User } from "../models/User";
import recoveryPassword from "../middleware/utils/recoveryPassword";

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const recoverPassword = async (req, res) => {
  try {
    const { email } = req.body;

    let user = await User.findOne({ email });
    if (!user)
      return res.status(203).json({
        msj: "Correo no encontrado. Por favor, ingresa un correo válido",
        status: false,
      });

    let code = "";
    for (let index = 0; index < 5; index++) {
      let character = Math.ceil(Math.random() * 5);
      code += character;
    }

    user.code_newpass = code;
    const userX = await user.save();

    res.status(200).json({
      msj: "Te hemos enviado un código de 5 dígitos a tu correo para verificar el cambio de contraseña. Sino has sido tu, ignora el mensaje",
      status: true,
    });
    recoveryPassword.sendMail(userX);
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const updatePassword = async (req, res) => {
  try {
    const { email, code_confirm_pass, newPassword } = req.body;

    let user = await User.findOne({ email });
    if (!user)
      return res.status(404).json({
        msj: "Correo no encontrado. Por favor, ingresa un correo válido",
        status: false,
      });

    if (user.code_newpass !== code_confirm_pass)
      return res.status(203).json({
        msj: "Código de verificación incorrecto. Por favor, ingresa nuevamente el código",
        status: false,
      });

    const hash = await encryptPassword(newPassword);
    user.password = hash;
    user.code_confirm_pass = code_confirm_pass;
    user.code_newpass = "";
    user.code_confirm_pass = "";
    await user.save();

    res
      .status(200)
      .json({ msj: "Contraseña actualizada correctamente", status: false });
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const updatePasswordWithToken = async (req, res) => {
  try {
    const userId = req.params.userId;
    const { email, newPassword, confirmNewPassword } = req.body;

    const user = await User.findById(userId);
    if (!user)
      return res
        .status(404)
        .json({ msj: "Usuario no encontrado", status: false });

    if (userId !== user._id.toString())
      return res.status(403).json({ msj: "Sin permisos", status: false });

    const emails = await User.findOne({ email });
    if (email !== emails.email.toString())
      return res.status(403).json({ msj: "Email no coincide", status: false });

    const has = await encryptPassword(newPassword && confirmNewPassword);
    user.password = has;
    await user.save();

    res
      .status(200)
      .json({ msj: "Contraseña actualizada correctamente", status: false });
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const updateUser = async (req, res) => {
  try {
    const userId = req.params.userId;
    const { firstName, lastName, phone, sex } = req.body;

    let user = await User.findById(userId);
    if (!user)
      return res
        .status(404)
        .json({ msj: "Usuario no encontrado", status: false });

    if (userId !== user._id.toString())
      return res.status(403).json({ msj: "Sin permisos", status: false });

    if ((firstName, lastName, phone, sex)) {
      user.firstName = firstName;
      user.lastName = lastName;
      user.phone = phone;
      user.sex = sex;
    }

    const updatedUser = await user.save();
    res.status(200).json({
      msj: "Datos actualizados correctamente",
      status: false,
      updatedUser,
    });
  } catch (err) {
    res.sta;
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const updateRole = async (req, res) => {
  try {
    const { userId, adminId } = req.params;
    const { roles } = req.body;

    let user = await User.findById(userId);
    if (!user)
      return res
        .status(404)
        .json({ msj: "Usuario no encontrado", status: false });

    let adminUser = await User.findById(adminId);
    if (!adminUser)
      return res
        .status(404)
        .json({ msj: "Admin no encontrado", status: false });

    const hasAdminRole = adminUser.roles.some(
      (role) => role.name === "Admin" && role.value === "2"
    );
    if (!hasAdminRole)
      return res.status(203).json({ msj: "Sin permisos", status: false });

    const updatedRole = await User.updateOne(
      { _id: userId },
      { $set: { roles } }
    );

    res.status(200).json({
      msj: "Rol de usuario actualizado",
      status: true,
      updatedRole,
    });
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const accountDelete = async (req, res) => {
  try {
    const userId = req.params.userId;

    let user = await User.findByIdAndDelete(userId);
    if (userId !== user._id.toString())
      return res.status(203).json({ msj: "Sin permisos", status: false });

    res.status(200).json({
      msj: "Cuenta eliminada correctamente. Esperamos volverte a ver",
      status: false,
    });
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const getAllUsers = async (req, res) => {
  try {
    const adminId = req.params.adminId;

    let adminUser = await User.findById(adminId);

    const hasAdminRole =
      adminUser &&
      adminUser.roles.some(
        (role) => role.name === "Admin" && role.value === "2"
      );
    if (!hasAdminRole)
      return res.status(203).json({ msj: "Sin permisos", status: false });

    const cant = await User.countDocuments();
    const data = await User.find(
      {},
      {
        firstName: 1,
        lastName: 1,
        email: 1,
        phone: 1,
        sex: 1,
        document: 1,
        documentType: 1,
        roles: 1,
        activate: 1,
      }
    )
      .skip(req.body.skippag)
      .limit(req.body.limit)
      .sort({ createdAt: 1 });

    res.status(200).json({
      msj: "Cargando usuarios",
      status: false,
      data,
      pagination: {
        pag: req.params.pag,
        perpage: req.body.limit,
        pags: Math.ceil(cant / req.body.limit),
      },
    });
  } catch (err) {
    res.status(500).json(err);
  }
};
