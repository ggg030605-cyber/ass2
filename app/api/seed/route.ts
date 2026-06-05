import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

const schedules = [
  {
    flightNo: "DF101",
    origin: "NZNE",
    destination: "YSSY",
    originName: "Dairy Flat",
    destinationName: "Sydney",
    aircraft: "SyberJet SJ30i",
    capacity: 6,
    price: 950,
    departureTime: "2026-06-12T10:30:00+12:00",
    arrivalTime: "2026-06-12T12:30:00+10:00",
    bookings: [],
  },
  {
    flightNo: "DF201",
    origin: "NZNE",
    destination: "NZRO",
    originName: "Dairy Flat",
    destinationName: "Rotorua",
    aircraft: "Cirrus SF50",
    capacity: 4,
    price: 220,
    departureTime: "2026-06-09T07:30:00+12:00",
    arrivalTime: "2026-06-09T08:20:00+12:00",
    bookings: [],
  },
  {
    flightNo: "DF202",
    origin: "NZRO",
    destination: "NZNE",
    originName: "Rotorua",
    destinationName: "Dairy Flat",
    aircraft: "Cirrus SF50",
    capacity: 4,
    price: 220,
    departureTime: "2026-06-09T09:00:00+12:00",
    arrivalTime: "2026-06-09T09:50:00+12:00",
    bookings: [],
  },
  {
    flightNo: "DF301",
    origin: "NZNE",
    destination: "NZGB",
    originName: "Dairy Flat",
    destinationName: "Claris",
    aircraft: "Cirrus SF50",
    capacity: 4,
    price: 180,
    departureTime: "2026-06-10T09:00:00+12:00",
    arrivalTime: "2026-06-10T09:35:00+12:00",
    bookings: [],
  },
  {
    flightNo: "DF401",
    origin: "NZNE",
    destination: "NZCI",
    originName: "Dairy Flat",
    destinationName: "Tuuta",
    aircraft: "HondaJet Elite",
    capacity: 5,
    price: 620,
    departureTime: "2026-06-12T08:30:00+12:00",
    arrivalTime: "2026-06-12T11:15:00+12:45",
    bookings: [],
  },
  {
    flightNo: "DF501",
    origin: "NZNE",
    destination: "NZTL",
    originName: "Dairy Flat",
    destinationName: "Lake Tekapo",
    aircraft: "HondaJet Elite",
    capacity: 5,
    price: 480,
    departureTime: "2026-06-15T08:00:00+12:00",
    arrivalTime: "2026-06-15T09:40:00+12:00",
    bookings: [],
  },
];

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB);

    await db.collection("schedules").deleteMany({});
    await db.collection("schedules").insertMany(schedules);

    return NextResponse.json({
      success: true,
      message: "Flight schedules inserted successfully",
      count: schedules.length,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to insert flight schedules",
      },
      { status: 500 }
    );
  }
}