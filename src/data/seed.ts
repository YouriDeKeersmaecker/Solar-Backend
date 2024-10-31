import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Seed Systems
  // ============
  await prisma.system.createMany({
    data: [
      {
        name: 'Milky Way',
      },
      {
        name: 'Andromeda',
      },
    ],
  });

  // Seed Stars
  // ==========
  await prisma.star.createMany({
    data: [
      {
        name: 'Alpha Centauri',
        class: 'G-type',
        systemId: 1,
      },
      {
        name: 'Betelgeuse',
        class: 'Red Supergiant',
        systemId: 2,
      },
      {
        name: 'Betelgeuse2',
        class: 'Red Supergiant',
        systemId: 2,
      },
    ],
  });

  // Seed Planets
  // ============
  await prisma.planet.createMany({
    data: [
      {
        name: 'Earth',
        livable: true,
        oxygenLevels: 21,
        systemId: 1,
      },
      {
        name: 'Mars',
        livable: false,
        oxygenLevels: 0,
        systemId: 1,
      },
      {
        name: 'Proxima b',
        livable: true,
        oxygenLevels: 15,
        systemId: 2,
      },
    ],
  });

  // Seed Resources
  // ==============
  await prisma.resource.createMany({
    data: [
      {
        name: 'Water',
        hazardous: false,
        type: 'Liquid',
      },
      {
        name: 'Iron',
        hazardous: false,
        type: 'Metal',
      },
      {
        name: 'Methane',
        hazardous: true,
        type: 'Gas',
      },
    ],
  });

  // Seed Planet Resources (Many-to-Many relation between Planet and Resource)
  // ========================================================================
  await prisma.planetResource.createMany({
    data: [
      {
        resourceId: 1,
        planetId: 1,
      },
      {
        resourceId: 2,
        planetId: 1,
      },
      {
        resourceId: 1,
        planetId: 2,
      },
      {
        resourceId: 3,
        planetId: 3,
      },
    ],
  });

  // Seed Explorers
  // ==============
  await prisma.explorer.createMany({
    data: [
      {
        name: 'John Doe',
        height: 180,
        weight: 75,
        systemId: 1,
      },
      {
        name: 'Jane Smith',
        height: 165,
        weight: 65,
        systemId: 2,
      },
    ],
  });
}

// Execute the main function and handle errors
main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
