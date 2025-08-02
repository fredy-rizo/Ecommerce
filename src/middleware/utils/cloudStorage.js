import { Storage } from "@google-cloud/storage";

const ksyFilename = require("./ecommerce-467123-55f9c79a002a.json");
import config from "../../config";

let projectId = "ecommerce-467123";
let keyFilename = "ecommerce-467123-55f9c79a002a";

const storage = new Storage({
  projectId,
  keyFilename,
  credentials: ksyFilename,
});

const bucket = storage.bucket(config.NAMEGOOGLECLOUD);
export { bucket };
