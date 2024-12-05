import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../core/password';
import Role from '../core/roles';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await hashPassword('12345678');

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

  await prisma.explorer.createMany({
    data: [
      {
        name: 'John Doe',
        height: 180,
        weight: 75,
        email: 'youri.dekeersmaecker@hogent.be',
        password_hash: passwordHash,
        roles: JSON.stringify([Role.ADMIN,Role.USER]),
        systemId: 1,
      },
      {
        name: 'Jane Smith',
        height: 165,
        weight: 65,
        email: 'youri.dekeersmaecke@hogent.be',
        password_hash: passwordHash,
        roles: JSON.stringify([Role.USER]),
        systemId: 2,
      },
    ],
  });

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

  await prisma.planet.update({
    where: { planetId: 1  },
    data: {
      resources: {
        connect: [
          { resourceId: 1 }, // Water
          { resourceId: 2 }, // Iron
        ],
      },
    },
  });

  await prisma.planet.update({
    where: { planetId: 2  },
    data: {
      resources: {
        connect: [
          { resourceId: 1 }, // Water
          { resourceId: 2 }, // Iron
        ],
      },
    },
  });

  await prisma.planet.update({
    where: { planetId: 3  },
    data: {
      resources: {
        connect: [
          { resourceId: 1 }, // Water
          { resourceId: 3 }, // Methane
        ],
      },
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });