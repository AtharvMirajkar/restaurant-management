import mongoose from "mongoose";

const RestaurantOwnerSchema = new mongoose.Schema(
  {
    restaurantName: {
      type: String,
      required: [true, "Please provide your restaurant name"],
      maxlength: [100, "Restaurant name cannot be more than 100 characters"],
    },
    ownerName: {
      type: String,
      required: [true, "Please provide owner name"],
      maxlength: [50, "Owner name cannot be more than 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Please provide an email"],
      unique: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Please provide a valid email",
      ],
    },
    password: {
      type: String,
      required: [true, "Please provide a password"],
      minlength: [6, "Password should be at least 6 characters long"],
      select: false,
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
    },
    phone: {
      type: String,
      required: [true, "Please provide a contact number"],
    },
    cuisine: {
      type: [String],
    },
    role: {
      type: String,
      default: "owner",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.RestaurantOwner ||
  mongoose.model("RestaurantOwner", RestaurantOwnerSchema);
