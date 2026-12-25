require('dotenv').config();

const sequelize = require('./config/db');
const Property = require('./models/Property');

const properties = [
  {
    title: 'Harbor View Ladies PG',
    location: 'Andheri West, Mumbai',
    latitude: 19.1364,
    longitude: 72.8296,
    price: 18500,
    description: 'Furnished rooms in a secure women-only PG near Andheri metro, with home-style meals and regular housekeeping.',
    images: ['https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80'],
    amenities: ['Wi-Fi', 'Meals', 'Housekeeping', 'CCTV', 'Laundry'],
    gender: 'girls',
    totalRooms: 18,
    availableRooms: 5
  },
  {
    title: 'Bandra Nest Co-living PG',
    location: 'Bandra East, Mumbai',
    latitude: 19.0596,
    longitude: 72.8505,
    price: 24000,
    description: 'Bright shared and private rooms for working professionals, a short commute from Bandra-Kurla Complex.',
    images: ['https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80'],
    amenities: ['Wi-Fi', 'AC', 'Kitchen', 'Power backup', 'Gym'],
    gender: 'co-ed',
    totalRooms: 24,
    availableRooms: 7
  },
  {
    title: 'North Campus Scholars Hostel',
    location: 'Kamla Nagar, Delhi',
    latitude: 28.6826,
    longitude: 77.2042,
    price: 11500,
    description: 'Student hostel close to Delhi University North Campus, with furnished twin rooms and a quiet study area.',
    images: ['https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80'],
    amenities: ['Wi-Fi', 'Meals', 'Study room', 'Laundry', 'Security'],
    gender: 'boys',
    totalRooms: 32,
    availableRooms: 9
  },
  {
    title: 'Saket Comfort Girls PG',
    location: 'Saket, Delhi',
    latitude: 28.5245,
    longitude: 77.2066,
    price: 14500,
    description: 'Well-maintained girls PG with furnished rooms, home-cooked food, and easy access to Saket metro station.',
    images: ['https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80'],
    amenities: ['Wi-Fi', 'Meals', 'AC', 'CCTV', 'Housekeeping'],
    gender: 'girls',
    totalRooms: 20,
    availableRooms: 4
  },
  {
    title: 'Indiranagar Urban Hostel',
    location: 'Indiranagar, Bangalore',
    latitude: 12.9784,
    longitude: 77.6408,
    price: 16500,
    description: 'Contemporary co-living hostel with furnished rooms and shared common spaces near Indiranagar metro.',
    images: ['https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80'],
    amenities: ['Wi-Fi', 'Kitchen', 'Coworking space', 'Laundry', 'Power backup'],
    gender: 'co-ed',
    totalRooms: 28,
    availableRooms: 8
  },
  {
    title: 'Koramangala Executive PG',
    location: 'Koramangala, Bangalore',
    latitude: 12.9352,
    longitude: 77.6245,
    price: 21000,
    description: 'Comfortable PG for professionals with single and twin sharing rooms near Koramangala business hubs.',
    images: ['https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80'],
    amenities: ['Wi-Fi', 'AC', 'Meals', 'Gym', 'Housekeeping'],
    gender: 'boys',
    totalRooms: 22,
    availableRooms: 6
  },
  {
    title: 'Viman Nagar Student Hostel',
    location: 'Viman Nagar, Pune',
    latitude: 18.5679,
    longitude: 73.9143,
    price: 12500,
    description: 'Affordable student hostel within easy reach of Pune colleges, with shared rooms and a supervised dining area.',
    images: ['https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80'],
    amenities: ['Wi-Fi', 'Meals', 'Study room', 'Laundry', 'Security'],
    gender: 'boys',
    totalRooms: 36,
    availableRooms: 12
  },
  {
    title: 'Baner Bloom Girls PG',
    location: 'Baner, Pune',
    latitude: 18.559,
    longitude: 73.7868,
    price: 15800,
    description: 'Secure, fully furnished girls PG in Baner with meal plans and a comfortable shared lounge.',
    images: ['https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80'],
    amenities: ['Wi-Fi', 'Meals', 'CCTV', 'Power backup', 'Housekeeping'],
    gender: 'girls',
    totalRooms: 16,
    availableRooms: 3
  },
  {
    title: 'Sector 15 Chandigarh Co-ed Hostel',
    location: 'Sector 15, Chandigarh',
    latitude: 30.7537,
    longitude: 76.768,
    price: 9800,
    description: 'Convenient student hostel near Panjab University with clean shared rooms, meals, and round-the-clock security.',
    images: ['https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80'],
    amenities: ['Wi-Fi', 'Meals', 'Study room', 'Laundry', 'Security'],
    gender: 'co-ed',
    totalRooms: 40,
    availableRooms: 14
  },
  {
    title: 'Chandigarh Rosewood Ladies PG',
    location: 'Sector 34, Chandigarh',
    latitude: 30.718,
    longitude: 76.7647,
    price: 13200,
    description: 'Friendly women-only PG with furnished rooms, home-style meals, and convenient access to Sector 34 offices.',
    images: ['https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80'],
    amenities: ['Wi-Fi', 'Meals', 'CCTV', 'Laundry', 'AC'],
    gender: 'girls',
    totalRooms: 18,
    availableRooms: 5
  }
];

async function seedProperties() {
  await sequelize.authenticate();
  await sequelize.sync();
  await sequelize.query(
    'ALTER TABLE "properties" ADD COLUMN IF NOT EXISTS "amenities" VARCHAR(255)[] NOT NULL DEFAULT ARRAY[]::VARCHAR(255)[]'
  );

  const counts = await sequelize.transaction(async transaction => {
    let inserted = 0;
    let updated = 0;

    for (const data of properties) {
      const existing = await Property.findOne({
        where: { title: data.title, location: data.location },
        transaction
      });

      if (existing) {
        await existing.update(data, { transaction });
        updated += 1;
      } else {
        await Property.create(data, { transaction });
        inserted += 1;
      }
    }

    return { inserted, updated };
  });

  console.log(`Seed complete: ${counts.inserted} inserted, ${counts.updated} updated.`);
}

seedProperties()
  .catch(error => {
    console.error('Property seed failed:', error);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
