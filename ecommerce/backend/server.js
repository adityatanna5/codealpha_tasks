const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");

require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/uploads", express.static("uploads"));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

/* ================= MULTER ================= */

const storage = multer.diskStorage({

  destination: (req, file, cb) => {
    cb(null, "uploads");
  },

  filename: (req, file, cb) => {
    cb(
      null,
      Date.now() + path.extname(file.originalname)
    );
  },

});

const upload = multer({
  storage,
});

/* ================= MODELS ================= */

const userSchema = new mongoose.Schema({

  name: String,

  email: String,

  password: String,

  isAdmin: {
    type: Boolean,
    default: false,
  },

});

const User = mongoose.model(
  "User",
  userSchema
);

const productSchema = new mongoose.Schema({

  name: String,

  price: Number,

  image: String,

  description: String,

  category: String,

  stock: Number,

});

const Product = mongoose.model(
  "Product",
  productSchema
);

const orderSchema = new mongoose.Schema({

  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },

  products: Array,

  totalPrice: Number,

  shippingAddress: String,

  status: {
    type: String,
    default: "Pending",
  },

});

const Order = mongoose.model(
  "Order",
  orderSchema
);

/* ================= AUTH MIDDLEWARE ================= */

const authMiddleware = async (
  req,
  res,
  next
) => {

  try {

    const token = req.headers.authorization;

    if (!token) {

      return res.status(401).json({
        message: "No token",
      });

    }

    const verified = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.user = verified;

    next();

  } catch (error) {

    res.status(401).json({
      message: "Invalid token",
    });

  }

};

const adminMiddleware = async (
  req,
  res,
  next
) => {

  const user = await User.findById(
    req.user.id
  );

  if (!user.isAdmin) {

    return res.status(403).json({
      message: "Admin only",
    });

  }

  next();

};

/* ================= AUTH ROUTES ================= */

app.post(
  "/api/auth/register",
  async (req, res) => {

    try {

      const {
        name,
        email,
        password,
      } = req.body;

      const existingUser =
        await User.findOne({ email });

      if (existingUser) {

        return res.status(400).json({
          message: "User already exists",
        });

      }

      const hashedPassword =
        await bcrypt.hash(password, 10);

      const user = new User({

        name,
        email,

        password: hashedPassword,

      });

      await user.save();

      res.json({
        message: "Registration Successful",
      });

    } catch (error) {

      res.status(500).json(error);

    }

  }
);

app.post(
  "/api/auth/login",
  async (req, res) => {

    try {

      const { email, password } = req.body;

      const user = await User.findOne({
        email,
      });

      if (!user) {

        return res.status(400).json({
          message: "User not found",
        });

      }

      const isMatch =
        await bcrypt.compare(
          password,
          user.password
        );

      if (!isMatch) {

        return res.status(400).json({
          message: "Invalid password",
        });

      }

      const token = jwt.sign(
        {
          id: user._id,
        },
        process.env.JWT_SECRET
      );

      res.json({
        token,
        user,
      });

    } catch (error) {

      res.status(500).json(error);

    }

  }
);

/* ================= PRODUCT ROUTES ================= */

app.post(
  "/api/products",
  authMiddleware,
  adminMiddleware,
  upload.single("image"),

  async (req, res) => {

    try {

      const product = new Product({

        name: req.body.name,

        price: req.body.price,

        description:
          req.body.description,

        category: req.body.category,

        stock: req.body.stock,

        image:
          `http://localhost:5000/uploads/${req.file.filename}`,

      });

      await product.save();

      res.json(product);

    } catch (error) {

      res.status(500).json(error);

    }

  }
);

app.get(
  "/api/products",
  async (req, res) => {

    try {

      const products =
        await Product.find();

      res.json(products);

    } catch (error) {

      res.status(500).json(error);

    }

  }
);

app.delete(
  "/api/products/:id",
  authMiddleware,
  adminMiddleware,

  async (req, res) => {

    try {

      await Product.findByIdAndDelete(
        req.params.id
      );

      res.json({
        message: "Product deleted",
      });

    } catch (error) {

      res.status(500).json(error);

    }

  }
);

/* ================= ORDER ROUTES ================= */

app.post(
  "/api/orders",
  authMiddleware,

  async (req, res) => {

    try {

      const {
        products,
        totalPrice,
        shippingAddress,
      } = req.body;

      const order = new Order({

        userId: req.user.id,

        products,

        totalPrice,

        shippingAddress,

      });

      await order.save();

      res.json({
        message: "Order placed",
      });

    } catch (error) {

      res.status(500).json(error);

    }

  }
);

/* ================= HOME ================= */

app.get("/", (req, res) => {

  res.send("API Running");

});

/* ================= SERVER ================= */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {

  console.log(
    `Server running on ${PORT}`
  );

});