import mongoose from "mongoose";
const { Schema } = mongoose;

const CartsSchema = new Schema(
  {
    products: [
      {
        user: {
          _id: String,
          firstName: String,
          lastName: String,
          roles: [{ name: String, value: String }],
          activate: [{ name: String, value: String }],
        },
        _id: String,
        title: String,
        description: String,
        sizes: Array,
        price: Number,
        imageUrlIp: Array,
        discount: String,
        discountPrice: String,
        minCant: Number,
        cantBuy: { type: Number, default: 0 },
        subtotal: Number,
        date: Date,
      },
    ],
    user: {
      _id: String,
      firstName: String,
      lastName: String,
      email: String,
      phone: Number,
      sex: String,
      document: String,
      documentType: String,
      activate: [{ name: String, value: String }],
    },
    cantBuy: Number,
    subtotal: Number,
    date_creation_cart_client: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Carts = mongoose.model("Carts", CartsSchema);
