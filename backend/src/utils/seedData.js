const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Equipment = require('../models/Equipment');
require('dotenv').config();

async function seedDatabase() {
  try {
    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/equipment_rental');
    console.log('Connexion MongoDB réussie');

    // Supprimer les données existantes
    await User.deleteMany({});
    await Equipment.deleteMany({});

    // Créer un utilisateur admin
    const admin = new User({
      firstName: 'Admin',
      lastName: 'System',
      email: 'admin@test.com',
      password: 'password123',
      role: 'admin',
      isActive: true,
      isEmailVerified: true
    });
    await admin.save();

    // Créer un utilisateur client
    const client = new User({
      firstName: 'Client',
      lastName: 'Test',
      email: 'client@test.com',
      password: 'password123',
      role: 'client',
      isActive: true,
      isEmailVerified: true
    });
    await client.save();

    // Créer quelques équipements avec des images par défaut
    const equipments = [
      {
        name: 'Excavatrice Caterpillar 320',
        description: 'Excavatrice hydraulique de 20 tonnes, idéale pour les gros travaux de terrassement. Équipée d\'un système GPS et d\'une climatisation pour le confort de l\'opérateur.',
        category: 'excavateur',
        brand: 'Caterpillar',
        model: '320',
        year: 2020,
        dailyRate: 350,
        specifications: {
          weight: 20,
          power: 150,
          capacity: 1.2,
          fuel: 'diesel'
        },
        images: [{
          filename: 'excavatrice-cat-320.jpg',
          originalName: 'Excavatrice CAT 320',
          url: 'https://images.pexels.com/photos/1078884/pexels-photo-1078884.jpeg',
          isPrimary: true
        }],
        location: {
          city: 'Paris',
          address: 'Zone industrielle Nord'
        },
        status: 'available',
        features: ['GPS', 'Climatisation', 'Marteau hydraulique', 'Chenilles en caoutchouc'],
        minimumRentalDays: 1,
        maximumRentalDays: 30
      },
      {
        name: 'Bulldozer Komatsu D65',
        description: 'Bulldozer puissant pour nivellement et terrassement. Machine robuste et fiable pour tous vos travaux de terrassement.',
        category: 'bulldozer',
        brand: 'Komatsu',
        model: 'D65',
        year: 2019,
        dailyRate: 400,
        specifications: {
          weight: 18,
          power: 180,
          fuel: 'diesel'
        },
        images: [{
          filename: 'bulldozer-komatsu-d65.jpg',
          originalName: 'Bulldozer Komatsu D65',
          url: 'https://images.pexels.com/photos/1078884/pexels-photo-1078884.jpeg',
          isPrimary: true
        }],
        location: {
          city: 'Lyon',
          address: 'Dépôt Sud'
        },
        status: 'available',
        features: ['Lame droite', 'Ripper arrière', 'Cabine ROPS/FOPS'],
        minimumRentalDays: 1,
        maximumRentalDays: 30
      },
      {
        name: 'Grue mobile Liebherr LTM 1030',
        description: 'Grue mobile de 30 tonnes pour levage précis. Idéale pour les chantiers urbains et les travaux de précision.',
        category: 'grue',
        brand: 'Liebherr',
        model: 'LTM 1030',
        year: 2021,
        dailyRate: 500,
        specifications: {
          weight: 25,
          power: 200,
          capacity: 30,
          fuel: 'diesel'
        },
        images: [{
          filename: 'grue-liebherr-ltm1030.jpg',
          originalName: 'Grue Liebherr LTM 1030',
          url: 'https://images.pexels.com/photos/162539/architecture-building-construction-work-162539.jpeg',
          isPrimary: true
        }],
        location: {
          city: 'Marseille',
          address: 'Port industriel'
        },
        status: 'available',
        features: ['Télescopique', 'Stabilisateurs automatiques', 'Système de sécurité LMI'],
        minimumRentalDays: 1,
        maximumRentalDays: 15
      },
      {
        name: 'Chargeuse Volvo L60H',
        description: 'Chargeuse compacte et maniable pour tous vos travaux de manutention. Parfaite pour les espaces restreints.',
        category: 'chargeuse',
        brand: 'Volvo',
        model: 'L60H',
        year: 2020,
        dailyRate: 280,
        specifications: {
          weight: 12,
          power: 120,
          capacity: 2.5,
          fuel: 'diesel'
        },
        images: [{
          filename: 'chargeuse-volvo-l60h.jpg',
          originalName: 'Chargeuse Volvo L60H',
          url: 'https://images.pexels.com/photos/1078884/pexels-photo-1078884.jpeg',
          isPrimary: true
        }],
        location: {
          city: 'Toulouse',
          address: 'Base logistique'
        },
        status: 'available',
        features: ['Direction articulée', 'Godet multi-usage', 'Cabine suspendue'],
        minimumRentalDays: 1,
        maximumRentalDays: 30
      },
      {
        name: 'Compacteur Bomag BW 213',
        description: 'Compacteur vibrant pour compactage de sols et d\'enrobés. Machine efficace pour la finition des chaussées.',
        category: 'compacteur',
        brand: 'Bomag',
        model: 'BW 213',
        year: 2018,
        dailyRate: 200,
        specifications: {
          weight: 8,
          power: 75,
          fuel: 'diesel'
        },
        images: [{
          filename: 'compacteur-bomag-bw213.jpg',
          originalName: 'Compacteur Bomag BW 213',
          url: 'https://images.pexels.com/photos/1078884/pexels-photo-1078884.jpeg',
          isPrimary: true
        }],
        location: {
          city: 'Nantes',
          address: 'Dépôt Ouest'
        },
        status: 'available',
        features: ['Vibration réglable', 'Arrosage automatique', 'Cabine ROPS'],
        minimumRentalDays: 1,
        maximumRentalDays: 20
      },
      {
        name: 'Tractopelle JCB 3CX',
        description: 'Tractopelle polyvalente pour excavation et chargement. Machine 2 en 1 très appréciée sur les chantiers.',
        category: 'autres',
        brand: 'JCB',
        model: '3CX',
        year: 2019,
        dailyRate: 320,
        specifications: {
          weight: 8.5,
          power: 100,
          capacity: 1.0,
          fuel: 'diesel'
        },
        images: [{
          filename: 'tractopelle-jcb-3cx.jpg',
          originalName: 'Tractopelle JCB 3CX',
          url: 'https://images.pexels.com/photos/1078884/pexels-photo-1078884.jpeg',
          isPrimary: true
        }],
        location: {
          city: 'Bordeaux',
          address: 'Zone d\'activité Sud'
        },
        status: 'available',
        features: ['4 roues motrices', 'Bras extensible', 'Attaches rapides'],
        minimumRentalDays: 1,
        maximumRentalDays: 25
      }
    ];

    for (const equipmentData of equipments) {
      const equipment = new Equipment(equipmentData);
      await equipment.save();
    }

    console.log('✅ Base de données initialisée avec succès');
    console.log('👤 Admin: admin@test.com / password123');
    console.log('👤 Client: client@test.com / password123');
    console.log(`📦 ${equipments.length} équipements créés`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation:', error);
    process.exit(1);
  }
}

// Exécuter le script si appelé directement
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;