const { findNearestCollege } = require('./colleges');

// Simple geocoding service for Chandigarh and nearby areas
// In production, you'd use Google Maps Geocoding API
const locationCoordinates = {
  // Chandigarh sectors and major areas
  'sector 1': { lat: 30.7333, lng: 76.7794 },
  'sector 2': { lat: 30.7345, lng: 76.7800 },
  'sector 3': { lat: 30.7357, lng: 76.7806 },
  'sector 4': { lat: 30.7369, lng: 76.7812 },
  'sector 5': { lat: 30.7381, lng: 76.7818 },
  'sector 6': { lat: 30.7393, lng: 76.7824 },
  'sector 7': { lat: 30.7405, lng: 76.7830 },
  'sector 8': { lat: 30.7417, lng: 76.7836 },
  'sector 9': { lat: 30.7429, lng: 76.7842 },
  'sector 10': { lat: 30.7441, lng: 76.7848 },
  'sector 11': { lat: 30.7453, lng: 76.7854 },
  'sector 12': { lat: 30.7465, lng: 76.7860 },
  'sector 13': { lat: 30.7477, lng: 76.7866 },
  'sector 14': { lat: 30.7489, lng: 76.7872 },
  'sector 15': { lat: 30.7501, lng: 76.7878 },
  'sector 16': { lat: 30.7513, lng: 76.7884 },
  'sector 17': { lat: 30.7525, lng: 76.7890 },
  'sector 18': { lat: 30.7537, lng: 76.7896 },
  'sector 19': { lat: 30.7549, lng: 76.7902 },
  'sector 20': { lat: 30.7561, lng: 76.7908 },
  'sector 21': { lat: 30.7573, lng: 76.7914 },
  'sector 22': { lat: 30.7585, lng: 76.7920 },
  'sector 23': { lat: 30.7597, lng: 76.7926 },
  'sector 24': { lat: 30.7609, lng: 76.7932 },
  'sector 25': { lat: 30.7621, lng: 76.7938 },
  'sector 26': { lat: 30.7633, lng: 76.7944 },
  'sector 27': { lat: 30.7645, lng: 76.7950 },
  'sector 28': { lat: 30.7657, lng: 76.7956 },
  'sector 29': { lat: 30.7669, lng: 76.7962 },
  'sector 30': { lat: 30.7681, lng: 76.7968 },
  'sector 31': { lat: 30.7693, lng: 76.7974 },
  'sector 32': { lat: 30.7705, lng: 76.7980 },
  'sector 33': { lat: 30.7717, lng: 76.7986 },
  'sector 34': { lat: 30.7729, lng: 76.7992 },
  'sector 35': { lat: 30.7741, lng: 76.7998 },
  'sector 36': { lat: 30.7753, lng: 76.8004 },
  'sector 37': { lat: 30.7765, lng: 76.8010 },
  'sector 38': { lat: 30.7777, lng: 76.8016 },
  'sector 39': { lat: 30.7789, lng: 76.8022 },
  'sector 40': { lat: 30.7801, lng: 76.8028 },
  'sector 41': { lat: 30.7813, lng: 76.8034 },
  'sector 42': { lat: 30.7825, lng: 76.8040 },
  'sector 43': { lat: 30.7837, lng: 76.8046 },
  'sector 44': { lat: 30.7849, lng: 76.8052 },
  'sector 45': { lat: 30.7861, lng: 76.8058 },
  'sector 46': { lat: 30.7873, lng: 76.8064 },
  'sector 47': { lat: 30.7885, lng: 76.8070 },
  'sector 48': { lat: 30.7897, lng: 76.8076 },
  'sector 49': { lat: 30.7909, lng: 76.8082 },
  'sector 50': { lat: 30.7921, lng: 76.8088 },
  'sector 51': { lat: 30.7933, lng: 76.8094 },
  'sector 52': { lat: 30.7945, lng: 76.8100 },
  'sector 53': { lat: 30.7957, lng: 76.8106 },
  'sector 54': { lat: 30.7969, lng: 76.8112 },
  'sector 55': { lat: 30.7981, lng: 76.8118 },
  'sector 56': { lat: 30.7993, lng: 76.8124 },
  'sector 57': { lat: 30.8005, lng: 76.8130 },
  'sector 58': { lat: 30.8017, lng: 76.8136 },
  'sector 59': { lat: 30.8029, lng: 76.8142 },
  'sector 60': { lat: 30.8041, lng: 76.8148 },
  'sector 61': { lat: 30.8053, lng: 76.8154 },
  'sector 62': { lat: 30.8065, lng: 76.8160 },
  'sector 63': { lat: 30.8077, lng: 76.8166 },
  'sector 64': { lat: 30.8089, lng: 76.8172 },
  'sector 65': { lat: 30.8101, lng: 76.8178 },
  'sector 66': { lat: 30.8113, lng: 76.8184 },
  'sector 67': { lat: 30.8125, lng: 76.8190 },
  'sector 68': { lat: 30.8137, lng: 76.8196 },
  'sector 69': { lat: 30.8149, lng: 76.8202 },
  'sector 70': { lat: 30.8161, lng: 76.8208 },
  
  // Mohali areas
  'phase 1': { lat: 30.7046, lng: 76.6982 },
  'phase 2': { lat: 30.7046, lng: 76.6982 },
  'phase 3': { lat: 30.7046, lng: 76.6982 },
  'phase 4': { lat: 30.7046, lng: 76.6982 },
  'phase 5': { lat: 30.7046, lng: 76.6982 },
  'phase 6': { lat: 30.7046, lng: 76.6982 },
  'phase 7': { lat: 30.7046, lng: 76.6982 },
  'phase 8': { lat: 30.7046, lng: 76.6982 },
  'phase 9': { lat: 30.7046, lng: 76.6982 },
  'phase 10': { lat: 30.7046, lng: 76.6982 },
  'phase 11': { lat: 30.7046, lng: 76.6982 },
  'mohali': { lat: 30.7046, lng: 76.6982 },
  
  // Panchkula areas
  'panchkula': { lat: 30.6942, lng: 76.8573 },
  'sector 1 panchkula': { lat: 30.6942, lng: 76.8573 },
  'sector 2 panchkula': { lat: 30.6942, lng: 76.8573 },
  
  // Zirakpur
  'zirakpur': { lat: 30.6419, lng: 76.8185 },
  'baltana': { lat: 30.6419, lng: 76.8185 },
  'dhakoli': { lat: 30.6419, lng: 76.8185 },
  
  // Default Chandigarh center
  'chandigarh': { lat: 30.7333, lng: 76.7794 }
};

// Geocode an address to get coordinates
function geocodeAddress(address) {
  const lowercaseAddress = address.toLowerCase().trim();
  
  // Try to find exact match
  if (locationCoordinates[lowercaseAddress]) {
    return locationCoordinates[lowercaseAddress];
  }
  
  // Try to find partial match
  for (const [key, coords] of Object.entries(locationCoordinates)) {
    if (lowercaseAddress.includes(key) || key.includes(lowercaseAddress)) {
      return coords;
    }
  }
  
  // Try to extract sector number
  const sectorMatch = lowercaseAddress.match(/sector\s*(\d+)/i);
  if (sectorMatch) {
    const sectorNum = sectorMatch[1];
    const sectorKey = `sector ${sectorNum}`;
    if (locationCoordinates[sectorKey]) {
      return locationCoordinates[sectorKey];
    }
  }
  
  // Try to extract phase number
  const phaseMatch = lowercaseAddress.match(/phase\s*(\d+)/i);
  if (phaseMatch) {
    const phaseNum = phaseMatch[1];
    const phaseKey = `phase ${phaseNum}`;
    if (locationCoordinates[phaseKey]) {
      return locationCoordinates[phaseKey];
    }
  }
  
  // Check for city names
  if (lowercaseAddress.includes('mohali')) {
    return locationCoordinates['mohali'];
  }
  if (lowercaseAddress.includes('panchkula')) {
    return locationCoordinates['panchkula'];
  }
  if (lowercaseAddress.includes('zirakpur')) {
    return locationCoordinates['zirakpur'];
  }
  
  // Default to Chandigarh center
  return locationCoordinates['chandigarh'];
}

// Update property with coordinates and distance from nearest college
async function updatePropertyLocation(property) {
  const coords = geocodeAddress(property.location);
  
  property.latitude = coords.lat;
  property.longitude = coords.lng;
  
  // Find nearest college and calculate distance
  const nearestCollege = findNearestCollege(coords.lat, coords.lng);
  property.distanceFromCollege = nearestCollege.distance;
  property.nearestCollege = nearestCollege.name;
  
  return property;
}

// Batch update multiple properties
async function updatePropertiesLocation(properties) {
  return Promise.all(properties.map(property => updatePropertyLocation(property)));
}

module.exports = {
  geocodeAddress,
  updatePropertyLocation,
  updatePropertiesLocation,
  locationCoordinates
};
