// Seed ADMIN + 3 nœuds de démonstration
// Lancer : node database/seed.js
const path = require('path');
const backendDir = path.resolve(__dirname, '../backend');

require(path.join(backendDir, 'node_modules/dotenv')).config({
  path: path.join(backendDir, '.env'),
});

const mongoose = require(path.join(backendDir, 'node_modules/mongoose'));
const bcrypt = require(path.join(backendDir, 'node_modules/bcryptjs'));

const User = require(path.join(backendDir, 'src/models/User'));
const ZoneSensor = require(path.join(backendDir, 'src/models/ZoneSensor'));

const MONGODB_URI = process.env.MONGODB_URI;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@smartair.local';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin123!';
const ADMIN_NAME = process.env.ADMIN_NAME || 'Admin SmartAir';

async function run() {
  if (!MONGODB_URI) {
    console.error('MONGODB_URI manquant dans backend/.env');
    process.exit(1);
  }

  await mongoose.connect(MONGODB_URI);
  console.log('[SEED] Connecté à MongoDB');

  const existing = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (existing) {
    console.log(`[SEED] ADMIN déjà présent : ${ADMIN_EMAIL}`);
  } else {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    const admin = await User.create({
      email: ADMIN_EMAIL.toLowerCase(),
      passwordHash,
      name: ADMIN_NAME,
      role: 'ADMIN',
    });
    console.log(`[SEED] ADMIN créé : ${admin.email} (mot de passe : ${ADMIN_PASSWORD})`);
  }

  const demoNodes = [
    { deviceId: 'air-node-01', name: 'Capteur Air Entrée Nord', zone: 'Zone A - Salle TP' },
    { deviceId: 'air-node-02', name: 'Capteur Couloir Central', zone: 'Zone B - Couloir' },
    { deviceId: 'air-node-03', name: 'Capteur Bibliothèque',    zone: 'Zone C - Bibliothèque' },
  ];

  for (const dn of demoNodes) {
    const exists = await ZoneSensor.findOne({ deviceId: dn.deviceId });
    if (!exists) {
      await ZoneSensor.create({
        deviceId: dn.deviceId,
        name: dn.name,
        zone: dn.zone,
        thresholds: { pm25GoodMax: 15, pm25ModerateMax: 35, co2GoodMax: 800, co2ModerateMax: 1200 },
        ledState: 'OFF',
        lastIndex: 'bon',
        status: 'offline',
      });
      console.log(`[SEED] Nœud ${dn.deviceId} créé (${dn.zone})`);
    } else {
      console.log(`[SEED] Nœud ${dn.deviceId} déjà présent`);
    }
  }

  await mongoose.disconnect();
  console.log('[SEED] Terminé');
}

run().catch((err) => {
  console.error('[SEED] Erreur :', err);
  process.exit(1);
});