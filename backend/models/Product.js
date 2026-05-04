const mongoose = require("mongoose");

const STATUS = {
  OUT_OF_STOCK: "Out of Stock",
  LOW_STOCK: "Low Stock",
  AVAILABLE: "Available"
};

function calculateStatus(quantity) {
  const stock = Number(quantity);

  if (!Number.isFinite(stock) || stock <= 0) {
    return STATUS.OUT_OF_STOCK;
  }

  if (stock <= 10) {
    return STATUS.LOW_STOCK;
  }

  return STATUS.AVAILABLE;
}

const productSchema = new mongoose.Schema(
  {
    productName: {
      type: String,
      required: [true, "Product name is required"],
      trim: true
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [0, "Quantity cannot be negative"]
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"]
    },
    supplier: {
      type: String,
      trim: true,
      default: "Not specified"
    },
    warehouseLocation: {
      type: String,
      trim: true,
      default: "Unassigned"
    },
    status: {
      type: String,
      enum: Object.values(STATUS),
      default: STATUS.AVAILABLE
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },
  {
    versionKey: false
  }
);

productSchema.pre("validate", function updateStatus(next) {
  this.status = calculateStatus(this.quantity);
  this.lastUpdated = new Date();
  next();
});

const Product = mongoose.model("Product", productSchema);

module.exports = {
  Product,
  calculateStatus
};
