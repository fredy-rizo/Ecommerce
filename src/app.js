import cors from "cors";
import morgan from "morgan";
import config from "./config";
import express from "express";
import session from "express-session";
import swaggerJsdoc from "swagger-jsdoc";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";

import User from "./routes/userRoutes";
import Product from "./routes/ProductRoutes";
import Carts from "./routes/cartsRoutes";
import passport from "passport";
require("./middleware/utils/passport");

const app = express();

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Ecommerce API",
      version: "1.0.0",
      description: "API de Ecommerce",
    },
    servers: [
      {
        url: "http://localhost:2005",
      },
    ],
  },
  apis: ["./src/routes/*.js"],
};

const swaggerSpec = swaggerJsdoc(options);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

console.log(config);

app.use(session({ secret: "cats", resave: false, saveUninitialized: true }));
app.use(passport.initialize());
app.use(passport.session());

app.get("/", (req, res) => {
  res.send('<a href="/auth/google">Autentificación</a>');
});

app.get(
  "/auth/google",
  passport.authenticate("google", { scope: ["email", "profile"] })
);

app.get(
  "/auth/google/callback",
  passport.authenticate("google", {
    successRedirect: "/protected",
    failureRedirect: "/auth/failure",
  })
);

app.get("/protected", isLoggedIn, (req, res) => {
  res.send(`Hola ${req.user.userName}`);
});

app.get("/auth/failure", (req, res) => {
  res.send("Algo salio mal...");
});

function isLoggedIn(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect("/");
}

app.get("/", (req, res) => {
  res.send("hola,  probando desde aqui 🫡");
});

app.set("port", config.PORT);
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));
app.use(cookieParser());

app.use((req, res, next) => {
  console.log("Time:", new Date());
  next();
});

app.use("/api/user", User);
app.use("/api/product", Product);
app.use("/api/carts", Carts);

export default app;
