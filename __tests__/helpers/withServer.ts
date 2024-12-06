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
          id: 1,
          name: 'Milky Way',
        },
        {
          id: 2,
          name: 'Andromeda',
        },
      ],
    });

    await prisma.explorer.createMany({
      data: [
        {
          id: 1,
          name: 'John Doe',
          height: 180,
          weight: 75,
          email: 'youri.dekeersmaecker@student.hogent.be',
          password_hash: passwordHash,
          roles: JSON.stringify([Role.ADMIN,Role.USER]),
          system_id: 1,
        },
        {
          id: 2,
          name: 'Jane Smith',
          height: 165,
          weight: 65,
          email: 'youri.dekeersmaecke@student.hogent.be',
          password_hash: passwordHash,
          roles: JSON.stringify([Role.USER]),
          system_id: 2,
        },
      ],
    });

    setter(supertest(server.getApp().callback()));
  });

  afterAll(async () => {
    await prisma.explorer.deleteMany();
    await prisma.system.deleteMany();

    await server.stop();
  });
}
