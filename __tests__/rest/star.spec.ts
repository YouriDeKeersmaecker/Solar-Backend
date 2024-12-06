/* import supertest from 'supertest';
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
  stars: [
    {
      starId: 1,
      name: 'Sun',
      class: 'G-Type',
      systemId: 1,
    },
    {
      starId: 2,
      name: 'Sirius',
      class: 'A-Type',
      systemId: 2,
    },
  ],
};

const dataToDelete = {
  systems: [1, 2],
  stars: [1, 2],
};

describe('Stars', () => {
  let server: Server;
  let request: supertest.Agent;

  beforeAll(async () => {
    server = await createServer();
    request = supertest(server.getApp().callback());
  });

  afterAll(async () => {
    await server.stop();
  });

  const url = '/api/stars';

  describe('GET /api/stars', () => {
    beforeAll(async () => {
      await prisma.system.createMany({ data: data.systems });
      await prisma.star.createMany({ data: data.stars });
    });

    afterAll(async () => {
      await prisma.star.deleteMany({ where: { starId: { in: dataToDelete.stars } } });
      await prisma.system.deleteMany({ where: { systemId: { in: dataToDelete.systems } } });
    });

    it('should 200 and return all stars', async () => {
      const response = await request.get(url);

      expect(response.statusCode).toBe(200);
      expect(response.body.items.length).toBe(2);
      expect(response.body.items).toEqual(expect.arrayContaining([
        {
          starId: 1,
          name: 'Sun',
          class: 'G-Type',
          system: {
            systemId: 1,
            name: 'Milky Way',
          },
        },
        {
          starId: 2,
          name: 'Sirius',
          class: 'A-Type',
          system: {
            systemId: 2,
            name: 'Andromeda',
          },
        },
      ]));
    });

    it('should 400 when given an invalid argument', async () => {
      const response = await request.get(`${url}?invalid=true`);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.query).toHaveProperty('invalid');
    });
  });

  describe('GET /api/stars/:starId', () => {
    beforeAll(async () => {
      await prisma.system.createMany({ data: data.systems });
      await prisma.star.createMany({ data: data.stars });
    });

    afterAll(async () => {
      await prisma.star.deleteMany({ where: { starId: { in: dataToDelete.stars } } });
      await prisma.system.deleteMany({ where: { systemId: { in: dataToDelete.systems } } });
    });

    it('should 200 and return the requested star', async () => {
      const response = await request.get(`${url}/1`);

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        starId: 1,
        name: 'Sun',
        class: 'G-Type',
        system: {
          systemId: 1,
          name: 'Milky Way',
        },
      });
    });

    it('should 404 when requesting a non-existent star', async () => {
      const response = await request.get(`${url}/30`);

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No star with this starId exists',
      });
      expect(response.body.stack).toBeTruthy();
    });

    it('should 400 when starId is invalid', async () => {
      const response = await request.get(`${url}/invalid`);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('starId');
    });
  });

  describe('POST /api/stars', () => {
    const starsToDelete: number[] = [];

    beforeAll(async () => {
      await prisma.system.createMany({ data: data.systems });
    });

    afterAll(async () => {
      await prisma.star.deleteMany({ where: { starId: { in: starsToDelete } } });
      await prisma.system.deleteMany({ where: { systemId: { in: dataToDelete.systems } } });
    });

    it('should 201 and return the created star', async () => {
      const response = await request.post(url).send({
        name: 'Proxima Centauri',
        class: 'M-Type',
        systemId: 1,
      });

      expect(response.statusCode).toBe(201);
      expect(response.body.starId).toBeTruthy();
      expect(response.body.name).toBe('Proxima Centauri');
      expect(response.body.class).toBe('M-Type');
      expect(response.body.system).toEqual({
        systemId: 1,
        name: 'Milky Way',
      });

      starsToDelete.push(response.body.starId);
    });

    it('should 400 for duplicate star name', async () => {
      const response = await request.post(url).send({
        name: 'Proxima Centauri',
        class: 'M-Type',
        systemId: 1,
      });

      expect(response.statusCode).toBe(400);
      expect(response.body).toMatchObject({
        code: 'VALIDATION_FAILED',
        message: 'A star with this name already exists',
      });
      expect(response.body.stack).toBeTruthy();
    });

    it('should 400 when missing star name', async () => {
      const response = await request.post(url).send({
        class: 'M-Type',
        systemId: 1,
      });

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('name');
    });

    it('should 400 when system doesn’t exist', async () => {
      const response = await request.post(url).send({
        name: 'Betelgeuse',
        class: 'M-Type',
        systemId: 100,
      });

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No system with this systemId exists',
      });
    });
  }); 

  describe('PUT /api/stars/:starId', () => {
    beforeAll(async () => {
      await prisma.system.createMany({ data: data.systems });
      await prisma.star.createMany({ data: data.stars });
    });
  
    afterAll(async () => {
      await prisma.star.deleteMany({ where: { starId: { in: dataToDelete.stars } } });
      await prisma.system.deleteMany({ where: { systemId: { in: dataToDelete.systems } } });
    });
  
    it('should 200 and return the updated star', async () => {
      const response = await request.put(`${url}/1`)
        .send({
          name: 'Updated Star Name',
          class: 'G-Type',
          systemId: 2,
        });

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        starId: 1,
        name: 'Updated Star Name',
        class: 'G-Type',
        system: {
          systemId: 2,
          name: 'Andromeda',
        },
      });
    });
  
    it('should 400 for duplicate star name', async () => {
      const response = await request.put(`${url}/2`)
        .send({
          name: 'Updated Star Name',
          class: 'M-Type',
          systemId: 2,
        });
  
      expect(response.statusCode).toBe(400);
      expect(response.body).toMatchObject({
        code: 'VALIDATION_FAILED',
        message: 'A star with this name already exists',
      });
      expect(response.body.stack).toBeTruthy();
    });
  
    it('should 400 when missing name', async () => {
      const response = await request.put(`${url}/1`)
        .send({ class: 'G-Type', systemId: 1 });
  
      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('name');
    });
  
    it('should 400 when missing class', async () => {
      const response = await request.put(`${url}/1`)
        .send({ name: 'Missing Class', systemId: 1 });
  
      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('class');
    });
  
    it('should 404 for non-existent star', async () => {
      const response = await request.put(`${url}/99`)
        .send({
          name: 'Non-existent Star',
          class: 'A-Type',
          systemId: 1,
        });
        
      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No star with this starId exists',
      });
    });
  
    it('should 404 for non-existent system', async () => {
      const response = await request.put(`${url}/1`)
        .send({
          name: 'Invalid System Star',
          class: 'A-Type',
          systemId: 10,
        });
  
      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No system with this systemId exists',
      });
    }); 
  });
  
  describe('DELETE /api/stars/:starId', () => {
    beforeAll(async () => {
      await prisma.system.createMany({ data: data.systems });
      await prisma.star.create({ data: data.stars[0]! });
    });
  
    afterAll(async () => {
      await prisma.star.deleteMany({ where: { starId: { in: dataToDelete.stars } } });
      await prisma.system.deleteMany({ where: { systemId: { in: dataToDelete.systems } } });
    });
  
    it('should 204 and return nothing', async () => {
      const response = await request.delete(`${url}/1`);
  
      expect(response.statusCode).toBe(204);
      expect(response.body).toEqual({});
    });
  
    it('should 404 when deleting a non-existent star', async () => {
      const response = await request.delete(`${url}/99`);
  
      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No star with this starId exists',
      });
    });
  
    it('should 400 for invalid starId', async () => {
      const response = await request.delete(`${url}/invalid`);
  
      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('starId');
    });
  }); 
});
 */