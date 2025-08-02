import { User, encryptPassword, comparePassword } from "../models/User";
import verifyAccount from "../middleware/utils/verifyAccount";
import config from "../config";
import jwt from "jsonwebtoken";

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const register = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      phone,
      sex,
      document,
      documentType,
      birthdate,
    } = req.body;

    if (
      !firstName ||
      !lastName ||
      !email ||
      !password ||
      !phone ||
      !sex ||
      !document ||
      !documentType ||
      !birthdate
    )
      return res.status(203).json({
        message: "Completa todos los campos para continuar",
        status: false,
      });

    let user = await User.findOne({ email: email.toLowerCase() });
    if (user)
      return res.status(202).json({
        msj: "Correo registrado. Por favor, intenta con uno diferente",
        status: false,
      });

    const Password = await encryptPassword(password);
    const roleDefault = [{ name: "Usuario", value: "1" }];
    const activateDefault = [{ name: "Inactivo", value: "2" }];

    const newUser = new User({
      firstName,
      lastName,
      email,
      password: Password,
      phone,
      sex,
      roles: roleDefault,
      activate: activateDefault,
      document,
      documentType,
      birthdate,
    });

    const savedUser = await newUser.save();

    let code = "";
    for (let index = 0; index < 5; index++) {
      let character = Math.ceil(Math.random() * 5);
      code += character;
    }

    savedUser.login_code = code;
    await savedUser.save();

    res.status(200).json({
      msj: "Cuenta creada exitosamente. Te hemos enviado un código de 5 dígitos a tu correo para verificar tu cuenta, por favor no lo compartas",
      status: true,
      savedUser,
    });
    verifyAccount.sendMail(savedUser);
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const verifyAccounts = async (req, res) => {
  try {
    const { email, code } = req.body;

    let user = await User.findOne({ email });
    if (!user || user.login_code !== code)
      return res.status(203).json({
        msj: "Código de verificación incorrecto. Inténtalo nuevamente",
        status: false,
      });

    user.login_code_confirmed = user.login_code;
    user.activate = [{ name: "Activado", value: "1" }];
    await user.save();

    res.status(200).json({
      msj: "Tu cuenta ha sido confirmada. Inicia sesión",
      status: true,
    });
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || (!password && password !== ""))
      return res.status(203).json({
        message: "Completa todos los campos para ingresar",
        status: false,
      });

    let user = await User.findOne({ email });
    if (!user)
      return res.status(203).json({
        msj: "Correo inexistente. Por favor, ingresa un correo válido",
        status: false,
      });

    if (
      !user.login_code_confirmed ||
      !user.activate.some(
        (active) => active.name === "Activado" && active.value === "1"
      )
    )
      return res.status(403).json({
        msj: "Tu cuenta aún no está activa. Por favor, confirma tu cuenta utilizando el código de verificación que te hemos enviado al correo",
        status: false,
      });

    const validatePassword = await comparePassword(password, user.password);
    if (!validatePassword)
      return res.status(203).json({
        msj: "Contraseña incorrecta. Inténtalo nuevamente",
        status: false,
      });

    const token = jwt.sign(
      {
        id: user.id,
        userName: user.userName,
        email: user.email,
        phone: user.phone,
        sex: user.sex,
        document: user.document,
        documentType: user.documentType,
        birthdate: user.birthdate,
        roles: user.roles,
        activate: user.activate,
      },
      config.SECRET,
      {
        expiresIn: "365d",
      }
    );

    const newUser = {
      id: user.id,
      token: token,
    };

    await User.updateOne({ _id: user.id }, newUser);
    res.status(200).json({
      msj: "Bienvenido!",
      status: true,
      token,
      user: {
        id: user.id,
        userName: user.userName,
        email: user.email,
        phone: user.phone,
        sex: user.sex,
        document: user.document,
        documentType: user.documentType,
        birthdate: user.birthdate,
        roles: user.roles,
        activate: user.activate,
      },
    });
  } catch (err) {
    res.status(500).json(err);
  }
};
