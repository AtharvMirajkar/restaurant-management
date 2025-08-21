import { NextResponse } from "next/server";
import { connect } from "@/lib/mongodb";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import RestaurantOwner from "@/app/models/RestaurantOwner";
import User from "@/app/models/User";

// Mark the route as dynamic
export const dynamic = "force-dynamic";

// Use the same model from register route
const RestaurantOwnerSchema =
  mongoose.models.RestaurantOwner ||
  mongoose.model("RestaurantOwner", RestaurantOwnerSchema);

export async function POST(request: Request) {
  try {
    await connect();

    const { email, password } = await request.json();

    // Check if all fields are provided
    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Please provide email and password" },
        { status: 400 }
      );
    }

    // Try to find user in both collections
    const owner = await RestaurantOwner.findOne({ email }).select("+password");
    const staff = await User.findOne({ email }).select("+password");

    let user = owner || staff;
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json(
        { success: false, error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
        restaurantId: owner ? user._id : user.restaurantId,
      },
      process.env.JWT_SECRET || "your-secret-key",
      { expiresIn: "30d" }
    );

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    return NextResponse.json({
      success: true,
      data: {
        user: userResponse,
        token,
      },
    });
  } catch (error: any) {
    console.error("Login error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to login",
      },
      { status: 500 }
    );
  }
}
