import { Product } from "../models/Product";
import { Carts } from "../models/Carts";

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const shoppingCart = async (req, res) => {
  try {
    const { productId } = req.params;
    const { cantBuy, sizes } = req.body;

    if (!cantBuy || cantBuy <= 0) {
      return res.status(203).json({ msj: "Cantidad inválida", status: false });
    }

    const productX = await Product.findById(productId);
    if (!productX)
      return res
        .status(404)
        .json({ msj: "Producto no encontrado", status: false });

    if (productX.minCant && cantBuy > productX.minCant)
      return res
        .status(203)
        .json({ msj: "Stock no disponible", status: false });

    //* Restar cantidad de producto
    productX.minCant -= cantBuy;

    //* Calcula precio de producto con descuento y sin decuento
    const price = productX.discountPrice
      ? parseFloat(productX.discountPrice)
      : parseFloat(productX.price);

    //* Sumar precio final de producto teniendo en cuenta la cantidad
    const subtotalProducto = price * cantBuy;

    const userData = {
      _id: req.user._id,
      firstName: req.user.firstName,
      lastName: req.user.lastName,
      email: req.user.email,
      phone: req.user.phone,
      sex: req.user.sex,
      document: req.user.document,
      documentType: req.user.documentType,
      activate: req.user.activate,
    };

    let cart = await Carts.findOne({ "user._id": req.user._id });

    if (!cart) {
      //* Crear carrito nuevo
      cart = new Carts({
        cantBuy,
        subtotal: subtotalProducto,
        products: [
          {
            user: productX.user,
            _id: productX._id,
            title: productX.title,
            description: productX.description,
            sizes,
            price: productX.price,
            imageUrlIp: productX.imageUrlIp,
            discount: productX.discount,
            discountPrice: productX.discountPrice,
            minCant: productX.minCant,
            subtotal: subtotalProducto,
            date: productX.date,
            cantBuy,
          },
        ],
        user: userData,
      });
    } else {
      //* Buscar si el producto ya existe con la misma talla
      const existingProduct = cart.products.find(
        (p) =>
          p._id === productX._id.toString() &&
          JSON.stringify(p.sizes) === JSON.stringify(sizes)
      );

      if (existingProduct) {
        //* Si ya existe → aumentar subtotal
        existingProduct.subtotal += subtotalProducto;
      } else {
        //* Si no existe → agregar nuevo producto
        cart.products.push({
          user: productX.user,
          _id: productX._id,
          title: productX.title,
          description: productX.description,
          sizes,
          price: productX.price,
          imageUrlIp: productX.imageUrlIp,
          discount: productX.discount,
          discountPrice: productX.discountPrice,
          minCant: productX.minCant,
          subtotal: subtotalProducto,
          date: productX.date,
        });
      }

      cart.cantBuy = Number(cart.cantBuy || 0) + Number(cantBuy);

      //* Recalcular subtotal total del carrito
      cart.subtotal = cart.products.reduce(
        (acc, p) => acc + (Number(p.subtotal) || 0),
        0
      );
    }

    await productX.save();
    await cart.save();

    res.status(200).json({
      msj: "Producto agregado/actualizado al carrito",
      status: true,
      subtotalCarrito: cart.subtotal,
      cantidadTotal: cart.cantBuy,
      cart,
    });
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

//* Sin terminar
export const updateCartQuantity = async (req, res) => {
  try {
    const { productId, cartId } = req.params;
    const { action } = req.body;

    if (!["increase", "decrease"].includes(action)) {
      return res.status(400).json({ msj: "Acción inválida", status: false });
    }

    const cart = await Carts.findOne({ _id: cartId, "user._id": req.user._id });
    if (!cart) {
      return res
        .status(404)
        .json({ msj: "Carrito no encontrado", status: false });
    }

    //* Encontrar producto en el carrito
    const productIndex = cart.products.findIndex(
      (p) => p._id.toString() === productId.toString()
    );
    if (productIndex === -1) {
      return res
        .status(404)
        .json({ msj: "Producto no encontrado en el carrito", status: false });
    }

    const cartProduct = cart.products[productIndex];
    const productX = await Product.findById(productId);
    if (!productX) {
      return res
        .status(404)
        .json({ msj: "Producto no encontrado", status: false });
    }

    //* Asegurar cantBuy
    cartProduct.cantBuy = Number(cartProduct.cantBuy || 0);
    const price = Number(cartProduct.discountPrice || cartProduct.price || 0);

    if (action === "increase") {
      if (productX.minCant <= 0) {
        return res
          .status(203)
          .json({ msj: "Sin stock disponible", status: false });
      }

      //* Aumentar
      cartProduct.cantBuy += 1;
      cartProduct.subtotal = price * cartProduct.cantBuy;

      //* Reducir stock del producto
      productX.minCant = (Number(productX.minCant) || 0) - 1;
      await productX.save();
    }

    if (action === "decrease") {
      if (cartProduct.cantBuy <= 1) {
        //* Si solo hay 1 → eliminar del carrito
        productX.minCant =
          (Number(productX.minCant) || 0) + cartProduct.cantBuy;
        await productX.save();

        cart.products.splice(productIndex, 1);
      } else {
        //* Disminuir cantidad
        cartProduct.cantBuy -= 1;
        cartProduct.subtotal = price * cartProduct.cantBuy;

        // Devolver stock
        productX.minCant = (Number(productX.minCant) || 0) + 1;
        await productX.save();
      }
    }

    //* Recalcular totales
    cart.subtotal = cart.products.reduce(
      (acc, p) => acc + (Number(p.subtotal) || 0),
      0
    );
    cart.cantBuy = cart.products.reduce(
      (acc, p) => acc + (Number(p.cantBuy) || 0),
      0
    );

    await cart.save();

    res.status(200).json({
      msj: "Carrito actualizado",
      status: true,
      subtotalCarrito: cart.subtotal,
      cantidadTotal: cart.cantBuy,
      cart,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const listMyBuy = async (req, res) => {
  try {
    const userId = req.user._id;
    const cant = await Carts.find({ "user._id": userId }).countDocuments();
    Carts.find({ "user._id": userId })
      .skip(req.body.skippag)
      .limit(req.body.limit)
      .sort({ _id: -1 })
      .then((data) =>
        res.status(200).json({
          msj: "Cargando mis compras",
          status: true,
          data,
          pagination: {
            pag: req.params.pag,
            perpage: req.body.limit,
            pags: Math.ceil(cant / req.body.limit),
          },
        })
      )
      .catch((err) =>
        res
          .status(203)
          .json({ msj: "Error al cargar mis compras", status: false, err })
      );
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const listMySale = async (req, res) => {
  try {
    const userId = req.user._id;
    const cant = await Carts.find({
      "products.user._id": userId,
    }).countDocuments();
    Carts.find({ "products.user._id": userId })
      .skip(req.body.skippag)
      .limit(req.body.limit)
      .sort({ _id: -1 })
      .then((data) =>
        res.status(200).json({
          msj: "Cargando mis ventas",
          status: true,
          data,
          pagination: {
            pag: req.params.pag,
            perpage: req.body.limit,
            pags: Math.ceil(cant / req.body.limit),
          },
        })
      )
      .catch((err) =>
        res
          .status(203)
          .json({ msj: "Error al cagar mis ventas", status: false, err })
      );
  } catch (err) {
    res.status(500).json(err);
  }
};
