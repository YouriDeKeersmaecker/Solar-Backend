import type supertest from 'supertest';
import { prisma } from '../../src/data';
import withServer from '../helpers/withServer';
import testAuthHeader from '../helpers/testAuthHeader';
import { login, loginAdmin } from '../helpers/login';
//import system from '../../src/rest/system';

describe('Explorers', () => {
  let request: supertest.Agent;
  let authHeader: string;
  let adminAuthHeader: string;

  withServer((r) => (request = r));

  beforeAll(async () => {
    authHeader = await login(request);
    adminAuthHeader = await loginAdmin(request);
  });

  const url = '/api/explorers';

  describe('GET /api/explorers', () => {
    
    it('should 200 and return all explorers', async () => {
      const response = await request.get(url).set('Authorization', adminAuthHeader);

      expect(response.statusCode).toBe(200);
      expect(response.body.items.length).toBe(2);
      expect(response.body.items).toEqual(expect.arrayContaining([
        {
          id: 1,
          name: 'John Doe',
          height: 180,
          weight: 75,
          email: 'youri.dekeersmaecker@student.hogent.be',
          system: {
            id: 1,
            name: 'Milky Way',
          },
        }, {
          id: 2,
          name: 'Jane Smith',
          height: 165,
          weight: 65,
          email: 'youri.dekeersmaecke@student.hogent.be',
          system: {
            id: 2,
            name: 'Andromeda',
          },
        }]));
    });
    
    it('should 400 when given an argument', async () => {
      const response = await request.get(`${url}?invalid=true`).set('Authorization', adminAuthHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.query).toHaveProperty('invalid');
    }); 

    it('should 403 when not an admin', async () => {
      const response = await request.get(url).set('Authorization', authHeader);

      expect(response.statusCode).toBe(403);
      expect(response.body).toMatchObject({
        code: 'FORBIDDEN',
        message: 'You are not allowed to view this part of the application',
      });
    });
    testAuthHeader(() => request.get(url));
  });

  describe('GET /api/explorers/:id', () => {
    it('should 200 and return the requested explorer', async () => {
      const response = await request.get(`${url}/2`).set('Authorization', authHeader);;

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        id: 2,
        name: 'Jane Smith',
        height: 165,
        weight: 65,
        email: 'youri.dekeersmaecke@student.hogent.be',
        system: { 
          id: 2,
          name: 'Andromeda',
        },
      });
    });

    it('should 200 and return my user info when passing \'me\' as id', async () => {
      const response = await request.get(`${url}/me`).set('Authorization', authHeader);

      expect(response.statusCode).toBe(200);
      expect(response.body).toMatchObject({
        id: 2,
        name: 'Jane Smith',
        height: 165,
        weight: 65,
        email: 'youri.dekeersmaecke@student.hogent.be',
        system: {
          id: 2,
          name: 'Andromeda',
        },
      });
    });

    it('should 404 when requesting not existing explorer(and admin explorer requesting)', async () => {
      const response = await request.get(`${url}/130`).set('Authorization', adminAuthHeader);

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No explorer with this id exists',
      });
      expect(response.body.stack).toBeTruthy();
    });

    it('should 400 with invalid id', async () => {
      const response = await request.get(`${url}/invalid`).set('Authorization', adminAuthHeader);

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('id');
    });
    testAuthHeader(() => request.get(`${url}/1`));
  });
  
  describe('POST /api/explorers', () => {
    afterAll(async () => {
      await prisma.explorer.deleteMany({
        where: {
          email: 'new.user@hogent.be',
        },
      });
    });
    it('should 201 and return the created explorers', async () => {
      const response = await request.post(url)
        .send({
          name: 'New User',
          height: 190,
          weight: 80,
          email: 'new.user@hogent.be',
          password: '123456789101112',
          systemId: 1,
        }).set('Authorization', authHeader);;

      expect(response.statusCode).toBe(200);
      expect(response.body.token).toBeDefined();
    }); 
  }); 

  describe('PUT /api/explorers/:id', () => {
  
    it('should 200 and return the updated explorer', async () => {
      const response = await request.put(`${url}/2`)
        .send({
          name: 'Updated Jane Smith',
          height: 185,
          weight: 80,
          email: 'new.user@hogent.be',
          systemId: 2,
        }).set('Authorization', authHeader);
      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        id: 2,
        name: 'Updated Jane Smith',
        height: 185,
        weight: 80,
        email: 'new.user@hogent.be',
        system: {
          id: 2,
          name: 'Andromeda',
        },
      });
    });

    it('should 403 when not an admin and not own explorer id', async () => {
      const response = await request.put(`${url}/1`)
        .send({
          name: 'Updated Jane Smith',
          height: 185,
          weight: 80,
          email: 'new.user@hogent.be',
          systemId: 2,
        })
        .set('Authorization', authHeader);

      expect(response.statusCode).toBe(403);
      expect(response.body).toMatchObject({
        code: 'FORBIDDEN',
        message: 'You are not allowed to view this explorer\'s information',
      });
    });
  
    testAuthHeader(() => request.put(`${url}/2`));
  }); 
  
  describe('DELETE /api/explorers/:id', () => {
  
    it('should 204 and return nothing', async () => {
      const response = await request.delete(`${url}/2`).set('Authorization', authHeader);
  
      expect(response.statusCode).toBe(204);
      expect(response.body).toEqual({});
    });
  
    it('should 404 with not existing user', async () => {
      const response = await request.delete(`${url}/123`).set('Authorization', adminAuthHeader);

      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({
        code: 'NOT_FOUND',
        message: 'No explorer with this id exists',
      });
      expect(response.body.stack).toBeTruthy();
    });

    it('should 403 when not an admin and not own explorer id', async () => {
      const response = await request.delete(`${url}/1`).set('Authorization', authHeader);

      expect(response.statusCode).toBe(403);
      expect(response.body).toMatchObject({
        code: 'FORBIDDEN',
        message: 'You are not allowed to view this explorer\'s information',
      });
    });

    testAuthHeader(() => request.delete(`${url}/2`));
  });  
});