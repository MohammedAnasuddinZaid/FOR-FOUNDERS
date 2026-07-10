import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { type, data } = body;

    switch (type) {
      case "user.created":
        break;
      case "user.updated":
        break;
      case "user.deleted":
        break;
      default:
        return NextResponse.json({ message: "Unknown webhook type" }, { status: 400 });
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ message: "Invalid webhook payload" }, { status: 400 });
  }
}
