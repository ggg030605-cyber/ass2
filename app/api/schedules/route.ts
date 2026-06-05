import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const orig = searchParams.get("orig");
    const dest = searchParams.get("dest");
    const date1 = searchParams.get("date1");
    const date2 = searchParams.get("date2");

    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB);

    const query: any = {};

    if (orig) {
      query.origin = orig;
    }

    if (dest) {
      query.destination = dest;
    }

    if (date1 || date2) {
      query.departureTime = {};

      if (date1) {
        query.departureTime.$gte = date1;
      }

      if (date2) {
        query.departureTime.$lte = date2 + "T23:59:59+12:00";
      }
    }

    const schedules = await db
      .collection("schedules")
      .find(query)
      .sort({ departureTime: 1 })
      .toArray();

    const result = schedules.map((flight) => ({
      ...flight,
      availableSeats: flight.capacity - flight.bookings.length,
    }));

    return NextResponse.json({
      success: true,
      count: result.length,
      schedules: result,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch schedules",
      },
      { status: 500 }
    );
  }
}