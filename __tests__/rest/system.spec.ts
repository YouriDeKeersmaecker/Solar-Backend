/* import supertest from 'supertest';
import createServer from '../../src/createServer';
import type { Server } from '../../src/createServer';
import { prisma } from '../../src/data';
//import star from '../../src/rest/star';
//import planet from '../../src/rest/planet';
//import system from '../../src/rest/system';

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
      name: 'Alpha Centauri',
      class: 'G-type',
      systemId: 1,
    },
    {
      starId: 2,
      name: 'Betelgeuse',
      class: 'Red Supergiant',
      systemId: 2,
    },
  ],
  planets: [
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
};

const dataToDelete = {
  systems: [1, 2],
  stars: [1, 2],
  planets: [1, 2, 3],
};

describe('Systems', () => {
  let server: Server;
  let request: supertest.Agent;

  beforeAll(async () => {
    server = await createServer();
    request = supertest(server.getApp().callback());
  });

  afterAll(async () => {
    await server.stop();
  });

  const url = '/api/systems';

  describe('GET /api/systems', () => {
    beforeAll(async () => {
      await prisma.system.createMany({ data: data.systems });
    });

    afterAll(async () => {
      await prisma.system.deleteMany({ where: { systemId: { in: dataToDelete.systems } } });
    });

    it('should 200 and return all systems', async () => {
      const response = await request.get(url);

      expect(response.statusCode).toBe(200);
      expect(response.body.items.length).toBe(2);
      expect(response.body.items).toEqual(expect.arrayContaining([
        {
          systemId: 1,
          name: 'Milky Way',
        },
        {
          systemId: 2,
          name: 'Andromeda',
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

  describe('GET /api/systems/:systemId', () => {
    beforeAll(async () => {
      await prisma.system.createMany({ data: data.systems });
      await prisma.star.createMany({ data: data.stars });
      await prisma.planet.createMany({ data: data.planets });
    });

    afterAll(async () => {
      await prisma.star.deleteMany({ where: { starId: { in: dataToDelete.stars } } });
      await prisma.planet.deleteMany({ where: { planetId: { in: dataToDelete.planets } } });
      await prisma.system.deleteMany({ where: { systemId: { in: dataToDelete.systems } } });
    });

    it('should 200 and return the requested explorer', async () => {
      const response = await request.get(`${url}/1`);

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        systemId: 1,
        name: 'Milky Way',
        stars: [
          {
            starId: 1,
            name: 'Alpha Centauri',
            class: 'G-type',
          },
        ],
        planets: [
          {
            planetId: 1,
            name: 'Earth',
            livable: true,
            oxygenLevels: 21,
          },
          {
            planetId: 2,
            name: 'Mars',
            livable: false,
            oxygenLevels: 0,
          },
        ],
        
      });
    });

    it('should 404 when requesting not existing system', async () => {
      const response = await request.get(`${url}/30`);

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No system with this systemId exists',
      });
      expect(response.body.stack).toBeTruthy();
    });

    /*it('should 400 with invalid explorerId', async () => {
      const response = await request.get(`${url}/invalid`);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('explorerId');
    }); 
  }); 

  /* describe('POST /api/explorers', () => {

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
        .send({
          name: 'John Doe the 2nd',
          height: 181,
          weight: 76,
          systemId: 1,
        });

      expect(response.statusCode).toBe(400);
      expect(response.body).toMatchObject({
        code: 'VALIDATION_FAILED',
        message: 'A explorer with this name already exists',
      });
      expect(response.body.stack).toBeTruthy();
    }); 

    it('should 400 when missing explorer name', async () => {
      const response = await request.post(url)
        .send({ 
          height: 181,
          weight: 76,
          system: 1,
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('name');
    });

    it('should 400 when weight lower than one', async () => {
      const response = await request.post(url)
        .send({
          name: 'John Doe the 2nd',
          height: 181,
          weight: 0,
          system: 1,
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('weight');
    });

    it('should 400 when height lower than one', async () => {
      const response = await request.post(url)
        .send({
          name: 'John Doe the 2nd',
          height: 0,
          weight: 76,
          system: 1,
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('height');
    });

    it('should 400 when system doesnt exist', async () => {
      const response = await request.post(url)
        .send({
          name: 'John Doe the 3rd',
          height: 10,
          weight: 76,
          systemId: 100,
        });

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No system with this id exists',
      });
    }); 
  }); 

  describe('PUT /api/explorers/:explorerId', () => {
    beforeAll(async () => {
      await prisma.system.createMany({ data: data.systems });
      await prisma.explorer.createMany({ data: data.explorers });
    });
  
    afterAll(async () => {
      await prisma.explorer.deleteMany({ where: { explorerId: { in: dataToDelete.explorers } } });
      await prisma.system.deleteMany({ where: { systemId: { in: dataToDelete.systems } } });
    });
  
    it('should 200 and return the updated explorer', async () => {
      const response = await request.put(`${url}/1`)
        .send({
          name: 'Updated John Doe',
          height: 185,
          weight: 80,
          systemId: 2,
        });
  
      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        explorerId: 1,
        name: 'Updated John Doe',
        height: 185,
        weight: 80,
        system: {
          systemId: 2,
          name: 'Andromeda',
        },
      });
    });
  
    it('should 400 for duplicate explorer name', async () => {
      const response = await request.put(`${url}/2`)
        .send({
          name: 'Updated John Doe',
          height: 185,
          weight: 80,
          systemId: 2,
        });
  
      expect(response.statusCode).toBe(400);
      expect(response.body).toMatchObject({
        code: 'VALIDATION_FAILED',
        message: 'An explorer with this name already exists',
      });
      expect(response.body.stack).toBeTruthy();
    });
  
    it('should 400 when missing name', async () => {
      const response = await request.put(`${url}/1`)
        .send({ height: 190, weight: 90 });
  
      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('name');
    });
  
    it('should 400 when height lower than one', async () => {
      const response = await request.put(`${url}/1`)
        .send({
          name: 'Invalid Explorer',
          height: 0,
          weight: 90,
        });
  
      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('height');
    });
    
    it('should 400 when weight lower than one', async () => {
      const response = await request.put(`${url}/1`)
        .send({
          name: 'Invalid Explorer',
          height: 181,
          weight: 0,
        });
  
      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('weight');
    });

    it('should 404 for non-existent explorer', async () => {
      const response = await request.put(`${url}/99`)
        .send({
          name: 'Non-existent Explorer',
          height: 170,
          weight: 70,
          systemId: 1,
        });
      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No explorer with this explorerId exists',
      });
    });

    it('should 404 for non-existent system', async () => {
      const response = await request.put(`${url}/1`)
        .send({
          name: 'Wrong Explorer',
          height: 170,
          weight: 70,
          systemId: 10,
        });
      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No system with this systemId exists',
      });
    }); 
  });
  
  describe('DELETE /api/explorers/:explorerId', () => {
    beforeAll(async () => {
      await prisma.system.createMany({ data: data.systems });
      await prisma.explorer.create({ data: data.explorers[0]! });
    });
  
    afterAll(async () => {
      await prisma.explorer.deleteMany({ where: { explorerId: { in: dataToDelete.explorers } } });
      await prisma.system.deleteMany({ where: { systemId: { in: dataToDelete.systems } } });
    });
  
    it('should 204 and return nothing', async () => {
      const response = await request.delete(`${url}/1`);
  
      expect(response.statusCode).toBe(204);
      expect(response.body).toEqual({});
    });
  
    it('should 404 when deleting a non-existent explorer', async () => {
      const response = await request.delete(`${url}/99`);
  
      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No explorer with this explorerId exists',
      });
    });
  
    it('should 400 for invalid explorerId', async () => {
      const response = await request.delete(`${url}/invalid`);
  
      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('explorerId');
    });
  });   
}); */