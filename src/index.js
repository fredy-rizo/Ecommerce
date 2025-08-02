import app from "./app";
import config from "./config";
import dataBase from "./database/dataBase";

const PORT = config.PORT || 3000;

const start = performance.now();
app.listen(PORT, () => {
  console.log(`Server-startup: ${(performance.now() - start).toFixed(2)}ms`);
  console.log(`Server on port ${PORT}`);
  dataBase();
});
