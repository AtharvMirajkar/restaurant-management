import { NextResponse } from "next/server";
import { connect } from "@/lib/mongodb";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import RestaurantOwner from "@/app/models/RestaurantOwner";

// Mark the route as dynamic
export const dynamic = "force-dynamic";

// Define the Restaurant Owner Schema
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

// Create the model
const RestaurantOwnerModel =
  mongoose.models.RestaurantOwner ||
  mongoose.model("RestaurantOwner", RestaurantOwnerSchema);

export async function POST(request: Request) {
  try {
    await connect();

    const body = await request.json();

    // Check if user already exists
    const existingUser = await RestaurantOwnerModel.findOne({
      email: body.email,
    });
    if (existingUser) {
      return NextResponse.json(
        { success: false, error: "Email already registered" },
        { status: 400 }
      );
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(body.password, salt);

    // Create new restaurant owner
    const restaurantOwner = await RestaurantOwnerModel.create({
      ...body,
      password: hashedPassword,
      role: "owner",
    });

    // Generate JWT token
    const token = jwt.sign(
      { id: restaurantOwner._id },
      process.env.JWT_SECRET || "your-secret-key",
      { expiresIn: "30d" }
    );

    // Remove password from response
    const ownerResponse = restaurantOwner.toObject();
    delete ownerResponse.password;

    return NextResponse.json(
      {
        success: true,
        data: {
          owner: ownerResponse,
          token,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Registration error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to register restaurant owner",
      },
      { status: 500 }
    );
  }
}
