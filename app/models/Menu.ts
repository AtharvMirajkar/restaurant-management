import mongoose from "mongoose";

const MenuSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide a name for this item"],
      maxlength: [60, "Name cannot be more than 60 characters"],
    },
    description: {
      type: String,
      required: [true, "Please provide a description"],
      maxlength: [200, "Description cannot be more than 200 characters"],
    },
    price: {
      type: Number,
      required: [true, "Please provide a price"],
      min: [0, "Price cannot be negative"],
    },
    category: {
      type: String,
      required: [true, "Please specify the category"],
      enum: ["appetizer", "main", "dessert", "beverage"],
    },
    image: {
      type: String,
      required: false,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RestaurantOwner",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Menu || mongoose.model("Menu", MenuSchema);
