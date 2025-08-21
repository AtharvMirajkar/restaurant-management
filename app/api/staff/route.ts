import { NextResponse } from "next/server";
import { connect } from "@/lib/mongodb";
import User from "@/app/models/User";
import RestaurantOwner from "@/app/models/RestaurantOwner";
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";
import jwt from "jsonwebtoken";

export const dynamic = "force-dynamic";

// Create staff member
export async function POST(request: Request) {
  try {
    await connect();

    // Get the token from the authorization header
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "your-secret-key"
    ) as { id: string };

    // Get restaurant owner details
    const restaurant = await RestaurantOwner.findById(decoded.id);
    if (!restaurant) {
      return NextResponse.json(
        { success: false, error: "Restaurant not found" },
        { status: 404 }
      );
    }

    const body = await request.json();

    // Check if user already exists
    const existingUser = await User.findOne({ email: body.email });
    if (existingUser) {
      return NextResponse.json(
        { success: false, error: "Email already registered" },
        { status: 400 }
      );
    }

    // Hash the password (using restaurant name as default password)
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(restaurant.restaurantName, salt);

    // Create new staff member
    const user = await User.create({
      ...body,
      password: hashedPassword,
      restaurantId: restaurant._id,
    });

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    return NextResponse.json(
      {
        success: true,
        data: userResponse,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Staff creation error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to create staff member",
      },
      { status: 500 }
    );
  }
}

// Get all staff members for a restaurant
export async function GET(request: Request) {
  try {
    await connect();

    // Get the token from the authorization header
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "your-secret-key"
    ) as { id: string };

    // Get all staff members for the restaurant
    const staff = await User.find({ restaurantId: decoded.id });

    return NextResponse.json({
      success: true,
      data: staff,
    });
  } catch (error: any) {
    console.error("Staff fetch error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to fetch staff members",
      },
      { status: 500 }
    );
  }
}
