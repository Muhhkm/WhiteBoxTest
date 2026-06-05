import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import * as userService from '../src/services/user.service';
import { validateUser } from '../src/utils/helpers';

// =============================================================
// Unit Test & Integration Test - User CRUD
// Menggunakan pola AAA (Arrange - Act - Assert)
// Framework: Vitest + Supertest
// Entitas: User (id, name, email)
// =============================================================

describe('User CRUD - Unit Test & Integration Test', () => {

  // Reset state sebelum setiap test agar saling independen
  beforeEach(() => {
    userService.resetUsers();
  });

  // =============================================================
  // CREATE - POST /users
  // =============================================================
  describe('CREATE - POST /users', () => {

    it('TC-01: Berhasil membuat user baru dengan data valid', async () => {
      // Arrange
      const payload = { name: 'David', email: 'david@example.com' };

      // Act
      const res = await request(app).post('/users').send(payload);

      // Assert
      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.name).toBe('David');
      expect(res.body.email).toBe('david@example.com');
    });

    it('TC-02: Gagal membuat user jika email tidak dikirim (data tidak valid)', async () => {
      // Arrange
      const payload = { name: 'David' }; // email tidak ada

      // Act
      const res = await request(app).post('/users').send(payload);

      // Assert
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error', 'Invalid user data');
    });

    it('TC-03: Gagal membuat user jika email sudah digunakan (duplikat)', async () => {
      // Arrange — email alice@example.com sudah ada di data awal
      const payload = { name: 'Alice Baru', email: 'alice@example.com' };

      // Act
      const res = await request(app).post('/users').send(payload);

      // Assert
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error', 'Email already exists');
    });

    it('TC-04: Gagal membuat user jika name tidak dikirim (data tidak valid)', async () => {
      // Arrange
      const payload = { email: 'noname@example.com' }; // name tidak ada

      // Act
      const res = await request(app).post('/users').send(payload);

      // Assert
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error', 'Invalid user data');
    });

  });

  // =============================================================
  // READ - GET /users  &  GET /users/:id
  // =============================================================
  describe('READ - GET /users & GET /users/:id', () => {

    it('TC-05: Berhasil mendapatkan semua daftar user', async () => {
      // Arrange — data sudah ada 3 user default (Alice, Bob, Charlie)

      // Act
      const res = await request(app).get('/users');

      // Assert
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(3);
      expect(res.body[0]).toHaveProperty('id');
      expect(res.body[0]).toHaveProperty('name');
      expect(res.body[0]).toHaveProperty('email');
    });

    it('TC-06: Berhasil mendapatkan user berdasarkan ID yang valid', async () => {
      // Arrange — user dengan id=1 adalah Alice
      const targetId = 1;

      // Act
      const res = await request(app).get(`/users/${targetId}`);

      // Assert
      expect(res.status).toBe(200);
      expect(res.body.id).toBe(1);
      expect(res.body.name).toBe('Alice');
      expect(res.body.email).toBe('alice@example.com');
    });

    it('TC-07: Gagal mendapatkan user dengan ID yang tidak ada (404)', async () => {
      // Arrange
      const nonExistentId = 999;

      // Act
      const res = await request(app).get(`/users/${nonExistentId}`);

      // Assert
      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('error', 'User not found');
    });

    it('TC-08: Gagal mendapatkan user dengan format ID tidak valid (bukan angka)', async () => {
      // Arrange
      const invalidId = 'abc';

      // Act
      const res = await request(app).get(`/users/${invalidId}`);

      // Assert
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error', 'Invalid ID');
    });

  });

  // =============================================================
  // UPDATE - PUT /users/:id
  // =============================================================
  describe('UPDATE - PUT /users/:id', () => {

    it('TC-09: Berhasil mengupdate data user yang ada', async () => {
      // Arrange — user id=2 adalah Bob
      const targetId = 2;
      const payload = { name: 'Bob Updated', email: 'bob.updated@example.com' };

      // Act
      const res = await request(app).put(`/users/${targetId}`).send(payload);

      // Assert
      expect(res.status).toBe(200);
      expect(res.body.id).toBe(2);
      expect(res.body.name).toBe('Bob Updated');
      expect(res.body.email).toBe('bob.updated@example.com');
    });

    it('TC-10: Gagal mengupdate user dengan ID yang tidak ada (404)', async () => {
      // Arrange
      const nonExistentId = 999;
      const payload = { name: 'Siapapun', email: 'siapapun@example.com' };

      // Act
      const res = await request(app).put(`/users/${nonExistentId}`).send(payload);

      // Assert
      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('error', 'User not found');
    });

    it('TC-11: Gagal mengupdate user jika email baru sudah dipakai user lain', async () => {
      // Arrange — coba ganti email Bob menjadi email Alice yang sudah ada
      const targetId = 2;
      const payload = { name: 'Bob', email: 'alice@example.com' };

      // Act
      const res = await request(app).put(`/users/${targetId}`).send(payload);

      // Assert
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error', 'Email already exists');
    });

  });

  // =============================================================
  // DELETE - DELETE /users/:id
  // =============================================================
  describe('DELETE - DELETE /users/:id', () => {

    it('TC-12: Berhasil menghapus user yang ada', async () => {
      // Arrange — user id=3 adalah Charlie
      const targetId = 3;

      // Act
      const res = await request(app).delete(`/users/${targetId}`);

      // Assert
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('message', 'User deleted successfully');

      // Verifikasi user benar-benar terhapus
      const getRes = await request(app).get(`/users/${targetId}`);
      expect(getRes.status).toBe(404);
    });

    it('TC-13: Gagal menghapus user dengan ID yang tidak ada (404)', async () => {
      // Arrange
      const nonExistentId = 999;

      // Act
      const res = await request(app).delete(`/users/${nonExistentId}`);

      // Assert
      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('error', 'User not found');
    });

    it('TC-14: Gagal menghapus user dengan format ID tidak valid (bukan angka)', async () => {
      // Arrange
      const invalidId = 'xyz';

      // Act
      const res = await request(app).delete(`/users/${invalidId}`);

      // Assert
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error', 'Invalid ID');
    });

  });

  // =============================================================
  // Unit Tests - User Service (langsung tanpa HTTP)
  // =============================================================
  describe('Unit Tests - userService langsung', () => {

    it('TC-15: createUser menghasilkan ID unik secara berurutan', () => {
      // Arrange
      userService.clearAllUsers();

      // Act
      const user1 = userService.createUser('Eve', 'eve@example.com');
      const user2 = userService.createUser('Frank', 'frank@example.com');

      // Assert
      expect(user1.id).toBe(1);
      expect(user2.id).toBe(2);
    });

    it('TC-16: getAllUsers mengembalikan salinan array (bukan referensi)', () => {
      // Arrange
      const users = userService.getAllUsers();
      const initialLength = users.length;

      // Act — modifikasi array hasil, tidak boleh mempengaruhi store asli
      users.push({ id: 999, name: 'Ghost', email: 'ghost@example.com' });

      // Assert
      expect(userService.getAllUsers().length).toBe(initialLength);
    });

    it('TC-17: getUserById mengembalikan null untuk ID yang tidak ada', () => {
      // Arrange
      const nonExistentId = 9999;

      // Act
      const result = userService.getUserById(nonExistentId);

      // Assert
      expect(result).toBeNull();
    });

    it('TC-18: deleteUser mengembalikan false untuk ID yang tidak ada', () => {
      // Arrange
      const nonExistentId = 9999;

      // Act
      const result = userService.deleteUser(nonExistentId);

      // Assert
      expect(result).toBe(false);
    });

  });

  // =============================================================
  // Unit Tests - validateUser Helper
  // =============================================================
  describe('Unit Tests - validateUser helper', () => {

    it('TC-19: validateUser melempar error jika name kosong', () => {
      // Arrange
      const emptyName = '';
      const email = 'test@example.com';

      // Act & Assert
      expect(() => validateUser(emptyName, email)).toThrow('Invalid user data');
      expect(() => validateUser(undefined, email)).toThrow('Invalid user data');
    });

    it('TC-20: validateUser melempar error jika email kosong', () => {
      // Arrange
      const name = 'TestUser';
      const emptyEmail = '';

      // Act & Assert
      expect(() => validateUser(name, emptyEmail)).toThrow('Invalid user data');
      expect(() => validateUser(name, undefined)).toThrow('Invalid user data');
    });

    it('TC-21: validateUser tidak melempar error jika name dan email tersedia', () => {
      // Arrange
      const name = 'Valid User';
      const email = 'valid@example.com';

      // Act & Assert
      expect(() => validateUser(name, email)).not.toThrow();
    });

  });

});
