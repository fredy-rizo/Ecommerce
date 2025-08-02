import mongoose from "mongoose";
import bcrypt from "bcrypt";
const { Schema } = mongoose;

const UserSchema = new Schema(
  {
    googleId: { type: String, default: "" },
    token: { type: String, default: "" },
    firstName: String,
    lastName: String,
    email: { type: String, lowercase: true },
    password: { type: String, default: "" },
    phone: { type: Number, default: 0 },
    sex: {
      type: String,
      enum: ["Masculino", "Femenino", "Otro"],
      required: true,
    },
    document: { type: Number, default: 0 },
    documentType: {
      type: String,
      enum: ["CC", "CE", "Pasaporte"],
      required: true,
    },
    birthdate: String,
    roles: [{ name: String, value: String }],
    activate: [{ name: String, value: String }],
    login_code: { type: String, default: "" },
    login_code_confirmed: { type: String, default: "" },
    code_newpass: { type: String, default: "" },
    code_confirm_pass: { type: String, default: "" },
  },
  { timestamps: true }
);

/**
 * activate user
 * 1 = usuario activo
 * 2 = usuario inactivo
 */

/**
 * roles
 * 1 = Usuario
 * 2 = admin
 */

export const encryptPassword = async (password) => {
  const salt = await bcrypt.genSalt(5);
  return await bcrypt.hash(password, salt);
};

export const comparePassword = async (password, receivedPassword) => {
  return await bcrypt.compare(password, receivedPassword);
};

export const User = mongoose.model("User", UserSchema);
