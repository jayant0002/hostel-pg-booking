import React, { useEffect, useState } from "react";

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    const token = localStorage.getItem("token");

    const res = await fetch("https://hostel-pg-booking.onrender.com/api/booking/my", {
      headers: { Authorization: `Bearer ${token}` }
    });

    const data = await res.json();
    setBookings(data);
  };

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">My Bookings</h1>

      {bookings.length === 0 ? (
        <p>No bookings yet.</p>
      ) : (
        bookings.map((b) => (
          <div
            key={b.id}
            className="border p-3 mb-3 rounded shadow bg-white"
          >
            <h2 className="font-bold text-lg">{b.property.title}</h2>
            <p>📍 {b.property.location}</p>
            <p>Check-in: {b.checkInDate}</p>
            <p>Check-out: {b.checkOutDate}</p>
            <p>Status: <b>{b.status}</b></p>
          </div>
        ))
      )}
    </div>
  );
}
