// College locations in Chandigarh and nearby areas
const colleges = [
  {
    id: 1,
    name: "Chandigarh University",
    latitude: 30.7642,
    longitude: 76.5772,
    address: "Chandigarh-Ludhiana Highway, Mohali, Punjab"
  },
  {
    id: 2,
    name: "Panjab University",
    latitude: 30.7645,
    longitude: 76.7845,
    address: "Sector 14, Chandigarh"
  },
  {
    id: 3,
    name: "Punjab Engineering College",
    latitude: 30.7653,
    longitude: 76.7844,
    address: "Sector 15, Chandigarh"
  },
  {
    id: 4,
    name: "University Institute of Engineering and Technology",
    latitude: 30.7645,
    longitude: 76.7845,
    address: "Sector 25, Chandigarh"
  },
  {
    id: 5,
    name: "Guru Gobind Singh College for Women",
    latitude: 30.7333,
    longitude: 76.7794,
    address: "Sector 26, Chandigarh"
  },
  {
    id: 6,
    name: "DAV College",
    latitude: 30.7333,
    longitude: 76.7794,
    address: "Sector 10, Chandigarh"
  },
  {
    id: 7,
    name: "MCM DAV College for Women",
    latitude: 30.7333,
    longitude: 76.7794,
    address: "Sector 36, Chandigarh"
  },
  {
    id: 8,
    name: "Government College of Art",
    latitude: 30.7333,
    longitude: 76.7794,
    address: "Sector 10C, Chandigarh"
  },
  {
    id: 9,
    name: "Post Graduate Government College",
    latitude: 30.7333,
    longitude: 76.7794,
    address: "Sector 11, Chandigarh"
  },
  {
    id: 10,
    name: "SD College",
    latitude: 30.7333,
    longitude: 76.7794,
    address: "Sector 32, Chandigarh"
  }
];

// Calculate distance between two points using Haversine formula
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c;
  return distance;
}

// Find nearest college to a given location
function findNearestCollege(latitude, longitude) {
  let nearestCollege = null;
  let minDistance = Infinity;

  colleges.forEach(college => {
    const distance = calculateDistance(latitude, longitude, college.latitude, college.longitude);
    if (distance < minDistance) {
      minDistance = distance;
      nearestCollege = {
        ...college,
        distance: Math.round(distance * 100) / 100 // Round to 2 decimal places
      };
    }
  });

  return nearestCollege;
}

// Get all colleges with distances from a given location
function getCollegesWithDistances(latitude, longitude) {
  return colleges.map(college => ({
    ...college,
    distance: Math.round(calculateDistance(latitude, longitude, college.latitude, college.longitude) * 100) / 100
  })).sort((a, b) => a.distance - b.distance);
}

module.exports = {
  colleges,
  calculateDistance,
  findNearestCollege,
  getCollegesWithDistances
};
