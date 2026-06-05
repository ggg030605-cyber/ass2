import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

function makeBookingReference() {
  return "BK" + Math.random().toString(36).substring(2, 8).toUpperCase();
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { scheduleId, passengerName, passengerEmail } = body;

    if (!scheduleId || !passengerName || !passengerEmail) {
      return NextResponse.json(
        {
          success: false,
          message: "Missing booking details",
        },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB);
    const schedulesCollection = db.collection("schedules");

    const schedule = await schedulesCollection.findOne({
      _id: new ObjectId(scheduleId),
    });

    if (!schedule) {
      return NextResponse.json(
        {
          success: false,
          message: "Flight not found",
        },
        { status: 404 }
      );
    }

    const bookings = Array.isArray(schedule.bookings) ? schedule.bookings : [];

    if (bookings.length >= schedule.capacity) {
      return NextResponse.json(
        {
          success: false,
          message: "This flight is full",
        },
        { status: 400 }
      );
    }

    const booking = {
      bookingReference: makeBookingReference(),
      passengerName,
      passengerEmail,
      createdAt: new Date(),
      status: "confirmed",
    };

    await schedulesCollection.updateOne(
      { _id: new ObjectId(scheduleId) },
      {
        $push: {
          bookings: booking,
        },
      } as any
    );

    return NextResponse.json({
      success: true,
      message: "Booking confirmed",
      booking,
      invoice: {
        flightNo: schedule.flightNo,
        from: schedule.originName,
        to: schedule.destinationName,
        departureTime: schedule.departureTime,
        arrivalTime: schedule.arrivalTime,
        aircraft: schedule.aircraft,
        price: schedule.price,
      },
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create booking",
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const passengerEmail = searchParams.get("passengerEmail");

    if (!passengerEmail) {
      return NextResponse.json(
        {
          success: false,
          message: "Passenger email is required",
        },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB);

    const schedules = await db
      .collection("schedules")
      .find({
        "bookings.passengerEmail": passengerEmail,
        "bookings.status": "confirmed",
      })
      .sort({ departureTime: 1 })
      .toArray();

    const result = schedules.map((schedule) => {
      const passengerBookings = schedule.bookings.filter(
        (booking: any) =>
          booking.passengerEmail === passengerEmail &&
          booking.status === "confirmed"
      );

      return {
        _id: schedule._id,
        flightNo: schedule.flightNo,
        originName: schedule.originName,
        destinationName: schedule.destinationName,
        origin: schedule.origin,
        destination: schedule.destination,
        aircraft: schedule.aircraft,
        departureTime: schedule.departureTime,
        arrivalTime: schedule.arrivalTime,
        price: schedule.price,
        bookings: passengerBookings,
      };
    });

    return NextResponse.json({
      success: true,
      count: result.length,
      bookings: result,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch passenger bookings",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { bookingReference } = body;

    if (!bookingReference) {
      return NextResponse.json(
        {
          success: false,
          message: "Booking reference is required",
        },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB);

    const result = await db.collection("schedules").updateOne(
      {
        "bookings.bookingReference": bookingReference,
      },
      {
        $set: {
          "bookings.$.status": "cancelled",
        },
      } as any
    );

    if (result.modifiedCount === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Booking reference not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Booking cancelled successfully",
      bookingReference,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to cancel booking",
      },
      { status: 500 }
    );
  }
}