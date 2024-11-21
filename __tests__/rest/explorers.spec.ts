import supertest from 'supertest';
import createServer from '../../src/createServer';
import type { Server } from '../../src/createServer';
import { prisma } from '../../src/data';

const data = {
  systems: [
    {
      systemId: 1,
      name: 'Milky Way',
    },
    {
      systemId: 2,
      name: 'Andromeda',
    },
    {
      systemId: 3,
      name: 'Andromeda2',
    },
  ],
  explorers: [
    {
      explorerId: 1,
      name: 'John Doe',
      height: 180,
      weight: 75,
      systemId: 1,
    },
    {
      explorerId: 2,
      name: 'Jane Smith',
      height: 165,
      weight: 65,
      systemId: 2,
    },
  ],
};

const dataToDelete = {
  systems: [1, 2],
  explorers: [1, 2],
};

describe('Explorers', () => {
  let server: Server;
  let request: supertest.Agent;

  beforeAll(async () => {
    server = await createServer();
    request = supertest(server.getApp().callback());
  });

  afterAll(async () => {
    await server.stop();
  });

  const url = '/api/explorers';

  describe('GET /api/explorers', () => {
    beforeAll(async () => {
      await prisma.system.createMany({ data: data.systems });
      await prisma.explorer.createMany({ data: data.explorers });
    });

    afterAll(async () => {
      await prisma.explorer.deleteMany({ where: { explorerId: { in: dataToDelete.explorers } } });
      await prisma.system.deleteMany({ where: { systemId: { in: dataToDelete.systems } } });
    });

    it('should 200 and return all explorers', async () => {
      const response = await request.get(url);

      expect(response.statusCode).toBe(200);
      expect(response.body.items).toEqual(expect.arrayContaining([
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
      ]));
    });
    /* it('should 400 when given an argument', async () => {
      const response = await request.get(`${url}?invalid=true`);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.query).toHaveProperty('invalid');
    }); */
  });

  describe('GET /api/explorers/:id', () => {

    beforeAll(async () => {
      // Create systems individually
      for (const system of data.systems) {
        await prisma.system.create({ data: system });
      }

      // Create explorers individually
      for (const explorer of data.explorers) {
        await prisma.explorer.create({ data: explorer });
      }
    });
  });

  afterAll(async () => {
    await prisma.explorer.deleteMany({ where: { explorerId: { in: dataToDelete.explorers } } });
    await prisma.system.deleteMany({ where: { systemId: { in: dataToDelete.systems } } });
  });

  it('should 200 and return the requested explorer', async () => {
    const response = await request.get(`${url}/1`);
    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual({
      name: 'John Doe',
      height: 180,
      weight: 75,
      systemId: 1,
    });
  });
  /* it('should 404 when requesting not existing explorer', async () => {
      const response = await request.get(`${url}/200`);

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No explorer with this id exists',
      });
      expect(response.body.stack).toBeTruthy();
    });

    it('should 400 with invalid explorer id', async () => {
      const response = await request.get(`${url}/invalid`);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
    }); */

  describe('POST /api/explorers', () => {

    const explorersToDelete: number[] = [];

    beforeAll(async () => {
      await prisma.system.createMany({ data: data.systems });
      await prisma.explorer.createMany({ data: data.explorers });
    });

    afterAll(async () => {
      await prisma.explorer.deleteMany({ where: { explorerId: { in: dataToDelete.explorers } } });
      await prisma.system.deleteMany({ where: { systemId: { in: dataToDelete.systems } } });
    });

    it('should 201 and return the created explorer', async () => {
      const response = await request.post('/api/explorers').send({
        explorerId: 1,
        name: 'John Doe the 2nd',
        height: 181,
        weight: 76,
        systemId: 1,
      });

      expect(response.statusCode).toBe(201);
      expect(response.body).toEqual({
        explorerId: 1,
        name: 'John Doe the 2nd',
        height: 181,
        weight: 76,
        system: {
          systemId: 1,
          name: 'Milky Way',
        },
      });

      explorersToDelete.push(response.body.explorerId);
    });
    
  });

  describe('PUT /api/explorer/:id', () => {

    beforeAll(async () => {
      await prisma.system.createMany({ data: data.systems });
      await prisma.explorer.createMany({ data: data.explorers });
    });

    afterAll(async () => {
      await prisma.explorer.deleteMany({ where: { explorerId: { in: dataToDelete.explorers } } });
      await prisma.system.deleteMany({ where: { systemId: { in: dataToDelete.systems } } });
    });

    it('should 200 and return the updated explorer', async () => {
      const response = await request.put('/api/explorers/1')
        .send({
          name: 'John Doe the 2nd',
          height: 180,
          weight: 75,
          systemId: 1,
        });

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        explorerId: 1,
        name: 'John Doe the 2nd',
        height: 180,
        weight: 75,
        systemId: 1,
      });
    });
  });

  describe('DELETE /api/explorers/:id', () => {
    beforeAll(async () => {
      await prisma.system.createMany({ data: data.systems });
      await prisma.explorer.createMany({ data: data.explorers });
    });

    afterAll(async () => {
      await prisma.explorer.deleteMany({ where: { explorerId: { in: dataToDelete.explorers } } });
      await prisma.system.deleteMany({ where: { systemId: { in: dataToDelete.systems } } });
    });
  
    it('should 204 and return nothing', async () => {
      const response = await request.delete('/api/explorers/1');
  
      expect(response.statusCode).toBe(204);
      expect(response.body).toEqual({}); // Empty body for 204 response
    });
  /* it('should 404 with not existing system', async () => {
      const response = await request.delete(`${url}/4`);

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No explorer with this id exists',
      });
      expect(response.body.stack).toBeTruthy();
    });

    it('should 400 with invalid system id', async () => {
      const response = await request.get(`${url}/invalid`);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
    }); */
  });
});