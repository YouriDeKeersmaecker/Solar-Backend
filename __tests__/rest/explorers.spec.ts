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
      expect(response.body.items.length).toBe(2);
      expect(response.body.items).toEqual(expect.arrayContaining([
        {
          explorerId: 1,
          name: 'John Doe',
          height: 180,
          weight: 75,
          system: {
            systemId: 1,
            name: 'Milky Way',
          },
        },
        {
          explorerId: 2,
          name: 'Jane Smith',
          height: 165,
          weight: 65,
          system: {
            systemId: 2,
            name: 'Andromeda',
          },
        },
      ]));
    });
    it('should 400 when given an argument', async () => {
      const response = await request.get(`${url}?invalid=true`);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.query).toHaveProperty('invalid');
    }); 
  });

  describe('GET /api/explorers/:explorerId', () => {
    beforeAll(async () => {
      await prisma.system.createMany({ data: data.systems });
      await prisma.explorer.createMany({ data: data.explorers });
    });

    afterAll(async () => {
      await prisma.explorer.deleteMany({ where: { explorerId: { in: dataToDelete.explorers } } });
      await prisma.system.deleteMany({ where: { systemId: { in: dataToDelete.systems } } });
    });

    it('should 200 and return the requested explorer', async () => {
      const response = await request.get(`${url}/1`);

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        explorerId: 1,
        name: 'John Doe',
        height: 180,
        weight: 75,
        system: {
          systemId: 1,
          name: 'Milky Way',
        },
      });
    });

    it('should 404 when requesting not existing explorer', async () => {
      const response = await request.get(`${url}/30`);

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No explorer with this explorerId exists',
      });
      expect(response.body.stack).toBeTruthy();
    });

    it('should 400 with invalid explorerId', async () => {
      const response = await request.get(`${url}/invalid`);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('explorerId');
    });
  });

  describe('POST /api/explorers', () => {

    const explorersToDelete: number[] = [];
    
    beforeAll(async () => {
      await prisma.system.createMany({ data: data.systems });
    });

    afterAll(async () => {
      await prisma.explorer.deleteMany({ where: { explorerId: { in: explorersToDelete } } });
      await prisma.system.deleteMany({ where: { systemId: { in: dataToDelete.systems } } });
    });

    it('should 201 and return the created explorers', async () => {
      const response = await request.post(url)
        .send({
          name: 'John Doe the 2nd',
          height: 181,
          weight: 76,
          systemId: 1,
        });

      expect(response.statusCode).toBe(201);
      expect(response.body.explorerId).toBeTruthy();
      expect(response.body.name).toBe('John Doe the 2nd');
      expect(response.body.height).toBe(181);
      expect(response.body.weight).toBe(76);
      expect(response.body.system).toEqual({
        systemId: 1,
        name: 'Milky Way',
      }); 

      explorersToDelete.push(response.body.explorerId);
    });

    it('should 400 for duplicate explorer name', async () => {
      const response = await request.post(url)
        .send({ name: 'John Doe the 2nd' });

      expect(response.statusCode).toBe(400);
      expect(response.body).toMatchObject({
        code: 'VALIDATION_FAILED',
        message: 'A explorer with this name already exists',
      });
      expect(response.body.stack).toBeTruthy();
    }); 

    /* it('should 400 when missing explorer', async () => {
      const rsponse = await request.post(url)
        .send({ 
          explorerId: 3,
          height: 181,
          weight: 76,
          system: {
            systemId: 1,
            name: 'Milky Way',
          },
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('name');
    });

    it('should 400 when weight lower than one', async () => {
      const response = await request.post(url)
        .send({
          explorerId: 3,
          name: 'John Doe the 2nd',
          height: 181,
          weight: 76,
          system: {
            systemId: 1,
            name: 'Milky Way',
          },
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('rating');
    });

    it('should 400 when rating higher than five', async () => {
      const response = await request.post(url)
        .send({
          name: 'The wrong place',
          rating: 6,
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('rating');
    });

    it('should 400 when rating is a decimal', async () => {
      const response = await request.post(url)
        .send({
          name: 'The wrong place',
          rating: 3.5,
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('rating');
    });*/
  }); 
});