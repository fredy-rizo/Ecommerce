import mongoose from "mongoose";
const { Schema } = mongoose;

const ProductSchema = new Schema(
  {
    user: {
      _id: String,
      firstName: String,
      lastName: String,
      roles: [{ name: String, value: String }],
    },
    title: String,
    description: String,
    sizes: [{ type: String, enum: ["XS", "S", "M", "L", "XL", "XXL"] }],
    price: Number,
    imageUrlIp: Array,
    imageUrlMn: Array,
    imageUrlIdz: Array,
    imageUrlIc: Array,
    discount: { type: String, default: "Sin descuento" },
    discountPrice: { type: String, default: "" },
    minCant: Number,
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Product = mongoose.model("Product", ProductSchema);
