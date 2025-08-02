import { imageGenerate, deleteImages } from "../middleware/tools/process";
import { Product } from "../models/Product";

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const agregate = async (req, res) => {
  try {
    const isAdminLevel2 = req.user.roles?.some(
      (role) => role.name === "Admin" && role.value === "2"
    );
    if (!isAdminLevel2)
      return res.status(203).json({
        msj: "Sin permisos",
        status: false,
      });

    const { title, description, sizes, price, minCant } = req.body;

    if (!title || !description || !sizes || !price) {
      res.status(200).json({
        message: "Completa  todos los campos para continuar",
        status: false,
      });
      return;
    }

    const files = req.files || {};

    const [imageUrlIpInfo, imageUrlMnInfo, imageUrlIdzInfo, imageUrlIcInfo] =
      await Promise.all([
        imageGenerate(files.imageUrlIp || [], "imageUrlIp"),
        imageGenerate(files.imageUrlMn || [], "imageUrlMn"),
        imageGenerate(files.imageUrlIdz || [], "imageUrlIdz"),
        imageGenerate(files.imageUrlIc || [], "imageUrlIc"),
      ]);

    const imageUrlIp = imageUrlIpInfo?.imageUrlIp || [];
    const imageUrlMn = imageUrlMnInfo?.imageUrlMn || [];
    const imageUrlIdz = imageUrlIdzInfo?.imageUrlIdz || [];
    const imageUrlIc = imageUrlIcInfo?.imageUrlIc || [];

    const deleteImageUrlIp = imageUrlIpInfo?.deleteFiles || [];
    const deleteimageUrlMn = imageUrlMnInfo?.deleteFiles || [];
    const deleteImageUrlIdz = imageUrlIdzInfo?.deleteFiles || [];
    const deleteImageUrlIc = imageUrlIcInfo?.deleteFiles || [];

    deleteImages([
      ...deleteImageUrlIp,
      ...deleteimageUrlMn,
      ...deleteImageUrlIdz,
      ...deleteImageUrlIc,
    ]);

    const { _id, firstName, lastName, roles } = req.user;
    const newPost = new Product({
      title,
      description,
      sizes,
      price,
      minCant,
      imageUrlIp,
      imageUrlMn,
      imageUrlIdz,
      imageUrlIc,
      user: { _id, firstName, lastName, roles },
    });

    newPost
      .save()
      .then((data) =>
        res.json({
          message: "Producto creado correctamente",
          status: true,
          data,
        })
      )
      .catch((error) =>
        res.json({ message: "Error al cargar post", status: false, error })
      );
    return;
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const productEdit = async (req, res) => {
  try {
    const { productId } = req.params;
    const { title, description, sizes, price, discount, minCant } = req.body;

    const productX = await Product.findById(productId);
    if (!productX)
      return res
        .status(404)
        .json({ msj: "Producto no encontrado", status: false });

    const isAdminLevel2 = req.user.roles?.some(
      (role) => role.name === "Admin" && role.value === "2"
    );
    if (!isAdminLevel2)
      return res.status(203).json({ msj: "Sin permisos", status: false });

    let imageUrlIp = productX.imageUrlIp;
    let imageUrlMn = productX.imageUrlMn;
    let imageUrlIdz = productX.imageUrlIdz;
    let imageUrlIc = productX.imageUrlIc;
    let deleteFiles = [];

    //TODO -> Procesamientos de imagen paralelo
    const [imageUrlIpRes, imageUrlMnRes, imageUrlIdzRes, imageUrlIcRes] =
      await Promise.all([
        req.files?.imageUrlIp?.length
          ? imageGenerate([req.files.imageUrlIp[0]], "imageUrlIp")
          : null,
        req.files?.imageUrlMn?.length
          ? imageGenerate([req.files.imageUrlMn[0]], "imageUrlMn")
          : null,
        req.files?.imageUrlIdz?.length
          ? imageGenerate([req.files.imageUrlIdz[0]], "imageUrlIdz")
          : null,
        req.files?.imageUrlIc?.length
          ? imageGenerate([req.files.imageUrlIc[0]], "imageUrlIc")
          : null,
      ]);

    if (imageUrlIpRes?.imageUrlIp?.length) {
      if (imageUrlIp) deleteFiles.push(imageUrlIp);
      imageUrlIp = imageUrlIpRes.imageUrlIp[0];
      deleteFiles = deleteFiles.concat(imageUrlIpRes.deleteFiles || []);
    }

    if (imageUrlMnRes?.imageUrlMn?.length) {
      if (imageUrlMn) deleteFiles.push(imageUrlMn);
      imageUrlMn = imageUrlMnRes.imageUrlMn[0];
      deleteFiles = deleteFiles.concat(imageUrlMnRes.deleteFiles || []);
    }

    if (imageUrlIdzRes?.imageUrlIdz?.length) {
      if (imageUrlIdz) deleteFiles.push(imageUrlIdz);
      imageUrlIdz = imageUrlIdzRes.imageUrlIdz[0];
      deleteFiles = deleteFiles.concat(imageUrlIdzRes.deleteFiles || []);
    }

    if (imageUrlIcRes?.imageUrlIc?.length) {
      if (imageUrlIc) deleteFiles.push(imageUrlIc);
      imageUrlIc = imageUrlIcRes.imageUrlIc[0];
      deleteFiles = deleteFiles.concat(imageUrlIcRes.deleteFiles || []);
    }

    if (deleteFiles.length > 0) {
      deleteImages(deleteFiles);
    }

    const updateData = {
      title,
      description,
      sizes,
      price,
      discount,
      minCant,
    };

    if (imageUrlIp && imageUrlIp !== productX.imageUrlIp) {
      updateData.imageUrlIp = imageUrlIp;
    }

    if (imageUrlMn && imageUrlMn !== productX.imageUrlMn) {
      updateData.imageUrlMn = imageUrlMn;
    }

    if (imageUrlIdz && imageUrlIdz !== productX.imageUrlIdz) {
      updateData.imageUrlIdz = imageUrlIdz;
    }

    if (imageUrlIc && imageUrlIc !== productX.imageUrlIc) {
      updateData.imageUrlIc = imageUrlIc;
    }

    //TODO -> Agrega el descuendo a discountPrice si hay un discount
    if (
      typeof discount === "string" &&
      !isNaN(parseFloat(discount)) &&
      isFinite(price)
    ) {
      const discountPercentage = parseFloat(discount);
      const discountedPrices = price * (1 - discountPercentage / 100);
      updateData.discountPrice = discountedPrices;
    }

    await Product.updateOne({ _id: productId }, { $set: updateData });
    const updatedProduct = await Product.findById(productId);
    res.status(200).json({
      msj: "Producto actualizado correctamente",
      status: true,
      updatedProduct,
    });
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const GetSearchProduct = async (req, res) => {
  try {
    const cant = await Product.countDocuments();
    await Product.find({
      title: new RegExp(req.params.query, "i"),
    })

      .skip(req.body.skippag)
      .limit(req.body.limit)
      .sort({ _id: -1 })
      .then((data) => {
        res.json({
          msj: "Cargando producto",
          status: true,
          data,
          pagination: {
            pag: req.params.pag,
            perpage: req.body.limit,
            pags: Math.ceil(cant / req.body.limit),
          },
        });
      })
      .catch((error) => {
        res.json({
          msj: "Error al cargar todas publicaciones",
          status: false,
          error,
        });
      });
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const GetAllProduct = async (req, res) => {
  try {
    const cant = await Product.countDocuments();
    Product.find()
      .skip(req.body.skippag)
      .limit(req.body.limit)
      .sort({ _id: -1 })
      .then((data) => {
        res.json({
          msj: "Cargando todos los productos",
          status: true,
          data,
          pagination: {
            pag: req.params.pag,
            perpage: req.body.limit,
            pags: Math.ceil(cant / req.body.limit),
          },
        });
      })
      .catch((error) => {
        res.json({
          msj: "Error al cargar todas publicaciones",
          status: false,
          error,
        });
      });
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const getProductId = async (req, res) => {
  try {
    const { productId } = req.params;
    Product.findById(productId)
      .then((data) =>
        res.json({
          msj: "Cargando producto",
          status: true,
          Product,
          data,
        })
      )
      .catch((error) =>
        res.json({
          msj: "Publicacion no encontrada, es posible que se haya sido eliminada",
          status: false,
          error,
        })
      );
  } catch (error) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const getPropProduct = async (req, res) => {
  try {
    const userId = req.params.userId;

    const cant = await Product.find({ "user._id": userId }).countDocuments();
    const data = await Product.find({ "user._id": userId })

      .skip(req.body.skippag)
      .limit(req.body.limit)
      .sort({ createdAt: -1 });

    res.status(200).json({
      msj: "Cargando mis productos",
      status: true,
      data,
      pagination: {
        pag: req.params.pag,
        perpage: req.body.limit,
        perpage: Math.ceil(cant / req.body.limit),
      },
    });
  } catch (err) {
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const productDelete = async (req, res) => {
  try {
    const { productId } = req.params;

    const productX = await Product.findById(productId);
    if (!productX)
      return res
        .status(404)
        .json({ msj: "Producto no encontrado", status: false });

    const isAdminLevel2 = req.user.roles?.some(
      (role) => role.name === "Admin" && role.value === "2"
    );
    if (!isAdminLevel2)
      return res.status(203).json({
        msj: "Sin permisos",
        status: false,
      });

    const removeProduct = await Product.findByIdAndDelete(productId);
    res.status(200).json({
      msj: "Producto eliminado correctamente",
      status: false,
      removeProduct,
    });
  } catch (err) {
    res.status(500).json(err);
  }
};
