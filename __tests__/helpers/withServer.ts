import supertest from 'supertest'; 
import type { Server } from '../../src/createServer'; 
import createServer from '../../src/createServer'; 
import { prisma } from '../../src/data'; 
import { hashPassword } from '../../src/core/password'; 
import Role from '../../src/core/roles'; 

export default function withServer(setter: (s: supertest.Agent) => void): void {
  let server: Server; 

  beforeAll(async () => {
    server = await createServer(); 

    const passwordHash = await hashPassword('12345678');
    await prisma.system.createMany({ 
      data:  [
        {
          systemId: 1,
          name: 'Milky Way',
        },
        {
          systemId: 2,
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

    setter(supertest(server.getApp().callback()));
  });

  afterAll(async () => {
    await prisma.system.deleteMany();
    await prisma.explorer.deleteMany();
    await prisma.star.deleteMany();

    await server.stop();
  });
}
