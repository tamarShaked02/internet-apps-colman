const request = require('supertest');
const app = require('../../app');

describe('Comments API (skipped by default)', () => {
  test.skip('create -> get -> delete comment flow', async () => {
    // These tests require a running Mongo instance pointed by DATABASE_URL env var.
    const newComment = {
      postId: '000000000000000000000000',
      content: 'Test comment',
      sender: 'Tester'
    };

    const createRes = await request(app).post('/comments').send(newComment);
    expect(createRes.statusCode).toBe(201);
    expect(createRes.body).toHaveProperty('_id');

    const id = createRes.body._id;
    const getRes = await request(app).get(`/comments/${id}`);
    expect(getRes.statusCode).toBe(200);
    expect(getRes.body.content).toBe(newComment.content);

    const delRes = await request(app).delete(`/comments/${id}`);
    expect(delRes.statusCode).toBe(200);
  });
});
