"use client";

import { useEffect, useState } from "react";

type Schedule = {
  _id: string;
  flightNo: string;
  origin: string;
  destination: string;
  originName: string;
  destinationName: string;
  aircraft: string;
  capacity: number;
  price: number;
  departureTime: string;
  arrivalTime: string;
  bookings: unknown[];
  availableSeats: number;
};

type Invoice = {
  flightNo: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  aircraft: string;
  price: number;
};

type PassengerBooking = {
  _id: string;
  flightNo: string;
  originName: string;
  destinationName: string;
  origin: string;
  destination: string;
  aircraft: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  bookings: {
    bookingReference: string;
    passengerName: string;
    passengerEmail: string;
    status: string;
  }[];
};

export default function Home() {
  const [origin, setOrigin] = useState("NZNE");
  const [destination, setDestination] = useState("YSSY");
  const [date1, setDate1] = useState("2026-06-09");
  const [date2, setDate2] = useState("2026-06-15");
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [selectedFlight, setSelectedFlight] = useState<Schedule | null>(null);

  const [passengerName, setPassengerName] = useState("");
  const [passengerEmail, setPassengerEmail] = useState("");

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [bookingReference, setBookingReference] = useState("");

  const [lookupEmail, setLookupEmail] = useState("");
  const [passengerBookings, setPassengerBookings] = useState<PassengerBooking[]>([]);

  const [cancelReference, setCancelReference] = useState("");
  const [message, setMessage] = useState("");

  async function searchFlights() {
    setMessage("");
    setInvoice(null);

    const url = `/api/schedules?orig=${origin}&dest=${destination}&date1=${date1}&date2=${date2}`;
    const response = await fetch(url);
    const data = await response.json();

    if (data.success) {
      setSchedules(data.schedules);
    } else {
      setMessage("Failed to search flights.");
    }
  }

  async function makeBooking() {
    if (!selectedFlight) {
      setMessage("Please select a flight first.");
      return;
    }

    if (!passengerName || !passengerEmail) {
      setMessage("Please enter passenger name and email.");
      return;
    }

    const response = await fetch("/api/bookings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        scheduleId: selectedFlight._id,
        passengerName,
        passengerEmail,
      }),
    });

    const data = await response.json();

    if (data.success) {
      setInvoice(data.invoice);
      setBookingReference(data.booking.bookingReference);
      setMessage("Booking confirmed successfully.");
      setSelectedFlight(null);
      setPassengerName("");
      setPassengerEmail("");
      searchFlights();
    } else {
      setMessage(data.message || "Booking failed.");
    }
  }

  async function findPassengerBookings() {
    if (!lookupEmail) {
      setMessage("Please enter passenger email.");
      return;
    }

    setMessage("");
    const response = await fetch(`/api/bookings?passengerEmail=${lookupEmail}`);
    const data = await response.json();

    if (data.success) {
      setPassengerBookings(data.bookings);
      if (data.bookings.length === 0) {
        setMessage("No confirmed bookings found for this passenger.");
      }
    } else {
      setMessage(data.message || "Failed to find bookings.");
    }
  }

  async function cancelBooking() {
    if (!cancelReference) {
      setMessage("Please enter a booking reference.");
      return;
    }

    const response = await fetch("/api/bookings", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        bookingReference: cancelReference,
      }),
    });

    const data = await response.json();

    if (data.success) {
      setMessage("Booking cancelled successfully.");
      setCancelReference("");
      searchFlights();

      if (lookupEmail) {
        findPassengerBookings();
      }
    } else {
      setMessage(data.message || "Failed to cancel booking.");
    }
  }

  useEffect(() => {
    searchFlights();
  }, []);

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <section className="bg-slate-950 text-white">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <h1 className="text-4xl font-bold">Dairy Flat Air</h1>
          <p className="mt-3 max-w-2xl text-slate-300">
            A small luxury airline booking system for flights from Dairy Flat
            Airport to selected regional and international destinations.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-8">
        <div className="rounded-2xl bg-white p-6 shadow">
          <h2 className="text-2xl font-semibold">Search Flights</h2>

          <div className="mt-5 grid gap-4 md:grid-cols-4">
            <div>
              <label className="block text-sm font-medium">From</label>
              <select
                className="mt-1 w-full rounded-lg border p-2"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
              >
                <option value="NZNE">Dairy Flat (NZNE)</option>
                <option value="YSSY">Sydney (YSSY)</option>
                <option value="NZRO">Rotorua (NZRO)</option>
                <option value="NZGB">Claris (NZGB)</option>
                <option value="NZCI">Tuuta (NZCI)</option>
                <option value="NZTL">Lake Tekapo (NZTL)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium">To</label>
              <select
                className="mt-1 w-full rounded-lg border p-2"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              >
                <option value="YSSY">Sydney (YSSY)</option>
                <option value="NZNE">Dairy Flat (NZNE)</option>
                <option value="NZRO">Rotorua (NZRO)</option>
                <option value="NZGB">Claris (NZGB)</option>
                <option value="NZCI">Tuuta (NZCI)</option>
                <option value="NZTL">Lake Tekapo (NZTL)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium">Start Date</label>
              <input
                className="mt-1 w-full rounded-lg border p-2"
                type="date"
                value={date1}
                onChange={(e) => setDate1(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium">End Date</label>
              <input
                className="mt-1 w-full rounded-lg border p-2"
                type="date"
                value={date2}
                onChange={(e) => setDate2(e.target.value)}
              />
            </div>
          </div>

          <button
            onClick={searchFlights}
            className="mt-5 rounded-lg bg-slate-950 px-5 py-2 font-semibold text-white hover:bg-slate-800"
          >
            Search
          </button>
        </div>

        {message && (
          <div className="mt-5 rounded-lg bg-yellow-100 p-4 text-yellow-900">
            {message}
          </div>
        )}

        {invoice && (
          <div className="mt-6 rounded-2xl bg-green-50 p-6 shadow">
            <h2 className="text-2xl font-semibold text-green-900">
              Invoice / Booking Confirmation
            </h2>
            <div className="mt-3 space-y-1 text-green-900">
              <p>
                <strong>Booking Reference:</strong> {bookingReference}
              </p>
              <p>
                <strong>Flight:</strong> {invoice.flightNo}
              </p>
              <p>
                <strong>Route:</strong> {invoice.from} to {invoice.to}
              </p>
              <p>
                <strong>Departure:</strong> {invoice.departureTime}
              </p>
              <p>
                <strong>Arrival:</strong> {invoice.arrivalTime}
              </p>
              <p>
                <strong>Aircraft:</strong> {invoice.aircraft}
              </p>
              <p>
                <strong>Total Price:</strong> NZD ${invoice.price}
              </p>
            </div>
          </div>
        )}

        <div className="mt-8 grid gap-5">
          {schedules.length === 0 ? (
            <div className="rounded-2xl bg-white p-6 text-center shadow">
              No flights found. Try a wider date range or another route.
            </div>
          ) : (
            schedules.map((flight) => (
              <div key={flight._id} className="rounded-2xl bg-white p-6 shadow">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h3 className="text-xl font-bold">
                      {flight.flightNo}: {flight.originName} to{" "}
                      {flight.destinationName}
                    </h3>
                    <p className="mt-2 text-slate-600">
                      {flight.origin} → {flight.destination}
                    </p>
                    <p className="text-slate-600">Aircraft: {flight.aircraft}</p>
                    <p className="text-slate-600">
                      Departure: {flight.departureTime}
                    </p>
                    <p className="text-slate-600">
                      Arrival: {flight.arrivalTime}
                    </p>
                  </div>

                  <div className="text-left md:text-right">
                    <p className="text-2xl font-bold">NZD ${flight.price}</p>
                    <p className="mt-1 text-slate-600">
                      Seats left: {flight.availableSeats} / {flight.capacity}
                    </p>
                    <button
                      onClick={() => setSelectedFlight(flight)}
                      disabled={flight.availableSeats <= 0}
                      className="mt-4 rounded-lg bg-blue-700 px-5 py-2 font-semibold text-white hover:bg-blue-600 disabled:bg-slate-400"
                    >
                      Book This Flight
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow">
            <h2 className="text-2xl font-semibold">Find Passenger Bookings</h2>
            <p className="mt-2 text-slate-600">
              Enter a passenger email to display all confirmed scheduled flights.
            </p>

            <input
              className="mt-4 w-full rounded-lg border p-2"
              value={lookupEmail}
              onChange={(e) => setLookupEmail(e.target.value)}
              placeholder="Passenger email"
            />

            <button
              onClick={findPassengerBookings}
              className="mt-4 rounded-lg bg-slate-950 px-5 py-2 font-semibold text-white hover:bg-slate-800"
            >
              Find Bookings
            </button>

            <div className="mt-5 space-y-3">
              {passengerBookings.map((flight) => (
                <div key={flight._id} className="rounded-lg border p-4">
                  <h3 className="font-bold">
                    {flight.flightNo}: {flight.originName} to{" "}
                    {flight.destinationName}
                  </h3>
                  <p className="text-sm text-slate-600">
                    Departure: {flight.departureTime}
                  </p>
                  <p className="text-sm text-slate-600">
                    Arrival: {flight.arrivalTime}
                  </p>
                  <p className="text-sm text-slate-600">
                    Aircraft: {flight.aircraft}
                  </p>
                  {flight.bookings.map((booking) => (
                    <p
                      key={booking.bookingReference}
                      className="mt-2 text-sm font-semibold text-blue-700"
                    >
                      Reference: {booking.bookingReference}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow">
            <h2 className="text-2xl font-semibold">Cancel Booking</h2>
            <p className="mt-2 text-slate-600">
              Enter the booking reference shown on the invoice.
            </p>

            <input
              className="mt-4 w-full rounded-lg border p-2"
              value={cancelReference}
              onChange={(e) => setCancelReference(e.target.value)}
              placeholder="Booking reference, e.g. BKABC123"
            />

            <button
              onClick={cancelBooking}
              className="mt-4 rounded-lg bg-red-700 px-5 py-2 font-semibold text-white hover:bg-red-600"
            >
              Cancel Booking
            </button>
          </div>
        </div>

        {selectedFlight && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
              <h2 className="text-2xl font-semibold">Make a Booking</h2>
              <p className="mt-2 text-slate-600">
                {selectedFlight.flightNo}: {selectedFlight.originName} to{" "}
                {selectedFlight.destinationName}
              </p>

              <div className="mt-5">
                <label className="block text-sm font-medium">Passenger Name</label>
                <input
                  className="mt-1 w-full rounded-lg border p-2"
                  value={passengerName}
                  onChange={(e) => setPassengerName(e.target.value)}
                  placeholder="Enter passenger name"
                />
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium">Passenger Email</label>
                <input
                  className="mt-1 w-full rounded-lg border p-2"
                  value={passengerEmail}
                  onChange={(e) => setPassengerEmail(e.target.value)}
                  placeholder="Enter passenger email"
                />
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={makeBooking}
                  className="flex-1 rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-600"
                >
                  Confirm Booking
                </button>
                <button
                  onClick={() => setSelectedFlight(null)}
                  className="flex-1 rounded-lg bg-slate-200 px-4 py-2 font-semibold hover:bg-slate-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}