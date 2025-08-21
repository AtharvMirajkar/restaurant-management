import { NextResponse } from "next/server";
import { connect } from "@/lib/mongodb";
import Menu from "@/app/models/Menu";
import jwt from "jsonwebtoken";

export const dynamic = "force-dynamic";

// Helper function to verify token and get user info
const verifyAuth = async (request: Request) => {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Unauthorized");
  }

  const token = authHeader.split(" ")[1];
  const decoded = jwt.verify(
    token,
    process.env.JWT_SECRET || "your-secret-key"
  ) as {
    id: string;
    role: string;
    restaurantId: string;
  };

  if (!["owner", "manager"].includes(decoded.role)) {
    throw new Error("Unauthorized - Insufficient permissions");
  }

  return decoded;
};

// Get all menu items for a restaurant
export async function GET(request: Request) {
  try {
    await connect();
    const decoded = await verifyAuth(request);

    const menuItems = await Menu.find({ restaurantId: decoded.restaurantId });
    return NextResponse.json({ success: true, data: menuItems });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: error.message === "Unauthorized" ? 401 : 500 }
    );
  }
}

// Create a new menu item
export async function POST(request: Request) {
  try {
    await connect();
    const decoded = await verifyAuth(request);

    const body = await request.json();
    const menuItem = await Menu.create({
      ...body,
      restaurantId: decoded.restaurantId,
    });

    return NextResponse.json(
      { success: true, data: menuItem },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: error.message === "Unauthorized" ? 401 : 500 }
    );
  }
}
