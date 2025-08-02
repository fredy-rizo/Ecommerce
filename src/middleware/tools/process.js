const sharp = require("sharp");
const fs = require("fs");
import { bucket } from "../utils/cloudStorage";
import config from "../../config";
import mongoose from "mongoose";
import path from "path";

export const imageGenerate = async (files, fieldName) => {
  const images = [];
  const deleteFiles = [];

  const processingPromises = files.map(async (element) => {
    const fileNameWithoutSpaces = element.originalname.replace(/\s/g, "_");
    const baseName = fileNameWithoutSpaces.split(".").slice(0, -1).join(".");

    const sizes = [
      { suffix: "ip", width: 1500, height: 2000 }, //TODO -> Imagen principal (ip) proporcion 3:4
      { suffix: "mn", width: 500, height: 666 }, //TODO -> Miniaturas (mn) proporcion 3:4
      { suffix: "idz", width: 2000, height: 2667 }, //TODO -> Imagen de detalle/zoom (idz) proporcion 3:4
      { suffix: "ic", width: 1080, height: 1080 }, //TODO -> Imagen cuadrada para catalogo(ic) proporcion 1:1
    ];

    const processingTasks = sizes.map(async ({ suffix, width, height }) => {
      const outputPath = `${element.destination}/${suffix}_${baseName}.webp`;

      await sharp(element.path)
        .resize(width, height)
        .webp({ quality: 70 })
        .toFile(outputPath)
        .then(() => ({ suffix, path: outputPath }));

      const uploadResult = await uploadImageStorage(
        outputPath,
        `${suffix}_${baseName}.webp`
      );

      return { [suffix]: uploadResult.imagelink || "" };
    });

    const [ipResult, mnResult, idzResult, icResult] = await Promise.all(
      processingTasks
    );

    const imageId = new mongoose.Types.ObjectId();
    const imageObject = {
      _id: imageId,
      urlip: ipResult.ip,
      urlmn: mnResult.mn,
      urlidz: idzResult.idz,
      urlic: icResult.ic,
    };

    imageObject[fieldName] = ipResult.ip || "";
    images.push(imageObject);
    deleteFiles.push(element.path);
  });
  await Promise.all(processingPromises);
  return { [fieldName]: images, deleteFiles };
};

export const uploadImageStorage = async (image, name) => {
  try {
    const datename =
      new Date().getFullYear() +
      new Date().getDate() +
      new Date().getMonth() +
      new Date().getHours() +
      new Date().getMinutes() +
      "-" +
      new Date().getSeconds() +
      new Date().getMilliseconds();

    const options = {
      destination: datename + name,
      metadata: {
        contentType: "image/webp",
      },
    };

    await bucket.upload(image, options);
    return {
      imagelink: `https://storage.googleapis.com/${config.NAMEGOOGLECLOUD}/${
        datename + name
      }`,
    };
  } catch (err) {
    console.error("Error al buscar directorio :", err);
  }
};

export const deleteImages = (files) => {
  try {
    if (!files || !Array.isArray(files)) return;

    const flatFiles = files.flat();
    const deleteFiles = new Set();

    for (const element of flatFiles) {
      if (typeof element !== "string") continue;

      const normalizedPath = path.normalize(element);

      if (fs.existsSync(normalizedPath) && !deleteFiles.has(normalizedPath)) {
        fs.unlinkSync(normalizedPath);
        deleteFiles.add(normalizedPath);
      }
    }
  } catch (err) {
    console.error("Error al buscar directorio: ", err);
  }
};
