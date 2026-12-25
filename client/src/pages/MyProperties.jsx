import React, { useEffect, useState } from "react";
import API from "../services/api";

export default function MyProperties() {
  const [properties, setProperties] = useState([]);

  // Fetch owner ki properties
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await API.get("/property/my");
        setProperties(res.data);
      } catch (err) {
        console.error(err);
        alert("Failed to load properties");
      }
    };
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-r from-yellow-100 via-orange-100 to-pink-100 p-8">
      <div className="max-w-3xl mx-auto bg-white shadow-xl rounded-2xl p-6">
        <h2 className="text-2xl font-bold text-orange-600 mb-4">
          🏠 My Properties
        </h2>

        {properties.length === 0 ? (
          <p className="text-gray-600">No properties added yet.</p>
        ) : (
          <ul className="space-y-4">
            {properties.map((p) => (
              <li
                key={p.id}
                className="border p-4 rounded-lg shadow-sm hover:shadow-md transition"
              >
                <h3 className="text-xl font-semibold text-gray-800">
                  {p.title}
                </h3>
                <p className="text-gray-600">📍 {p.location}</p>
                <p className="text-gray-600">💰 ₹{p.price}</p>
                <p className={p.availableRooms > 0 ? "text-green-700" : "font-semibold text-red-700"}>
                  {p.availableRooms > 0 ? `${p.availableRooms} rooms available` : "Booked"}
                </p>
                <p className="text-gray-500">{p.description}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
