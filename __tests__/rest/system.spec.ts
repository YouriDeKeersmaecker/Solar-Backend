import type supertest from 'supertest';
import { prisma } from '../../src/data';
import withServer from '../helpers/withServer';
import { login } from '../helpers/login';
import testAuthHeader from '../helpers/testAuthHeader';

const data = {
  stars: [
    {
      id: 1,
      name: 'Alpha Centauri',
      class: 'G-type',
      system_id: 1,
    },
    {
      id: 2,
      name: 'Betelgeuse',
      class: 'Red Supergiant',
      system_id: 2,
    },
  ],
  planets: [
    {
      id: 1,
      name: 'Earth',
      livable: true,
      oxygenLevels: 21,
      system_id: 1,
    },
    {
      id: 2,
      name: 'Mars',
      livable: false,
      oxygenLevels: 0,
      system_id: 1,
    },
    {
      id: 3,
      name: 'Proxima b',
      livable: true,
      oxygenLevels: 15,
      system_id: 2,
    },
  ],
};

const dataToDelete = {
  stars: [1, 2],
  planets: [1, 2, 3],
};

describe('Systems', () => {
  let request: supertest.Agent;
  let authHeader: string;

  withServer((r) => (request = r));
  
  beforeAll(async () => {
    authHeader = await login(request);
  });

  const url = '/api/systems';

  describe('GET /api/systems', () => {
    it('should 200 and return all systems', async () => {
      const response = await request.get(url).set('Authorization', authHeader);

      expect(response.statusCode).toBe(200);
      expect(response.body.items.length).toBe(2);
      expect(response.body.items).toEqual(expect.arrayContaining([
        {
          id: 1,
          name: 'Milky Way',
        },
        {
          id: 2,
          name: 'Andromeda',
        },
      ]));
    });

    it('should 400 when given an argument', async () => {
      const response = await request.get(`${url}?invalid=true`).set('Authorization', authHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.query).toHaveProperty('invalid');
    }); 
    testAuthHeader(() => request.get(url));
  });

  describe('GET /api/systems/:id', () => {
    beforeAll(async () => {
      await prisma.star.createMany({ data: data.stars });
      await prisma.planet.createMany({ data: data.planets });
    });

    afterAll(async () => {
      await prisma.star.deleteMany({ where: { id: { in: dataToDelete.stars } } });
      await prisma.planet.deleteMany({ where: { id: { in: dataToDelete.planets } } });
    });

    it('should 200 and return the requested explorer', async () => {
      const response = await request.get(`${url}/1`).set('Authorization', authHeader);

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        id: 1,
        name: 'Milky Way',
        stars: [
          {
            id: 1,
            name: 'Alpha Centauri',
            class: 'G-type',
          },
        ],
        planets: [
          {
            id: 1,
            name: 'Earth',
            livable: true,
            oxygenLevels: 21,
          },
          {
            id: 2,
            name: 'Mars',
            livable: false,
            oxygenLevels: 0,
          },
        ],
        
      });
    });

    it('should 404 when requesting not existing system', async () => {
      const response = await request.get(`${url}/30`).set('Authorization', authHeader);

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No system with this id exists',
      });
      expect(response.body.stack).toBeTruthy();
    });

    it('should 400 with invalid id', async () => {
      const response = await request.get(`${url}/invalid`).set('Authorization', authHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('id');
    });  
    testAuthHeader(() => request.get(`${url}/1`));
  });  

  describe('POST /api/systems', () => {

    const systemsToDelete: number[] = [];

    afterAll(async () => {
      await prisma.system.deleteMany({ where: { id: { in: systemsToDelete } } });
    });

    it('should 201 and return the created systems', async () => {
      const response = await request.post(url)
        .send({
          name: 'Milky Way the new one',
        }).set('Authorization', authHeader);

      expect(response.statusCode).toBe(201);
      expect(response.body.id).toBeTruthy();
      expect(response.body.name).toBe('Milky Way the new one');

      systemsToDelete.push(response.body.id);
    });

    it('should 400 for duplicate system name', async () => {
      const response = await request.post(url)
        .send({
          name: 'Milky Way the new one',
        }).set('Authorization', authHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body).toMatchObject({
        code: 'VALIDATION_FAILED',
        message: 'A system with this name already exists',
      });
      expect(response.body.stack).toBeTruthy();
    }); 

    it('should 400 when missing system name', async () => {
      const response = await request.post(url)
        .send({ 
        }).set('Authorization', authHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('name');
    });
    testAuthHeader(() => request.post(url));
  }); 

  describe('PUT /api/systems/:id', () => {
    beforeAll(async () => {
      await prisma.star.createMany({ data: data.stars });
      await prisma.planet.createMany({ data: data.planets });
    });

    afterAll(async () => {
      await prisma.star.deleteMany({ where: { id: { in: dataToDelete.stars } } });
      await prisma.planet.deleteMany({ where: { id: { in: dataToDelete.planets } } });
    });
  
    it('should 200 and return the updated system', async () => {
      const response = await request.put(`${url}/1`)
        .send({
          name: 'Milkyway maybe the third one?',
        }).set('Authorization', authHeader);
  
      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        id: 1,
        name: 'Milkyway maybe the third one?',
      });
    });
  
    it('should 400 for duplicate system name', async () => {
      const response = await request.put(`${url}/2`)
        .send({
          name: 'Milkyway maybe the third one?',
        }).set('Authorization', authHeader);
  
      expect(response.statusCode).toBe(400);
      expect(response.body).toMatchObject({
        code: 'VALIDATION_FAILED',
        message: 'A system with this name already exists',
      });
      expect(response.body.stack).toBeTruthy();
    });
  
    it('should 400 when missing name', async () => {
      const response = await request.put(`${url}/1`)
        .send().set('Authorization', authHeader);
  
      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('name');
    });

    it('should 404 for non-existent system', async () => {
      const response = await request.put(`${url}/99`)
        .send({
          name: 'unexisting dissapearing system',
        }).set('Authorization', authHeader);
        
      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No system with this id exists',
      });
    });
    testAuthHeader(() => request.put(`${url}/1`));
  }); 
  
  describe('DELETE /api/systems/:id', () => {
    it('should 404 when deleting a non-existent system', async () => {
      const response = await request.delete(`${url}/99`).set('Authorization', authHeader);
  
      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No system with this id exists',
      });
    });
  
    it('should 400 for invalid id', async () => {
      const response = await request.delete(`${url}/invalid`).set('Authorization', authHeader);
  
      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('id');
    });
    testAuthHeader(() => request.delete(`${url}/1`));
  });
}); 