const mongoose = require('mongoose');
const Interview = require('../models/Interview');
const { request, app, createUser, auth, futureDate } = require('./helpers');

const createApp = (token, data = {}) =>
  request(app)
    .post('/api/applications')
    .set(auth(token))
    .send({ company: 'Acme', jobTitle: 'Intern', status: 'Applied', ...data });

describe('Application management', () => {
  test('creates an application and returns it with the owner set', async () => {
    const { token, user } = await createUser('create');
    const res = await createApp(token, { company: 'Google', jobTitle: 'SWE Intern' });

    expect(res.status).toBe(201);
    expect(res.body.application.company).toBe('Google');
    expect(res.body.application.owner).toBe(user._id);
  });

  test('reads, updates and deletes an application', async () => {
    const { token } = await createUser('crud');
    const created = await createApp(token, { company: 'Initial Co' });
    const id = created.body.application._id;

    const read = await request(app).get(`/api/applications/${id}`).set(auth(token));
    expect(read.status).toBe(200);
    expect(read.body.application.company).toBe('Initial Co');

    const updated = await request(app)
      .put(`/api/applications/${id}`)
      .set(auth(token))
      .send({ status: 'Interview', company: 'Updated Co' });
    expect(updated.status).toBe(200);
    expect(updated.body.application.status).toBe('Interview');
    expect(updated.body.application.company).toBe('Updated Co');

    const deleted = await request(app).delete(`/api/applications/${id}`).set(auth(token));
    expect(deleted.status).toBe(200);

    const gone = await request(app).get(`/api/applications/${id}`).set(auth(token));
    expect(gone.status).toBe(404);
  });

  test('rejects an application with no company (invalid data)', async () => {
    const { token } = await createUser('invalid');
    const res = await request(app)
      .post('/api/applications')
      .set(auth(token))
      .send({ jobTitle: 'Intern' });

    expect(res.status).toBe(400);
    expect(res.body.details.some((d) => d.field === 'company')).toBe(true);
  });

  test('rejects an unknown status value', async () => {
    const { token } = await createUser('badstatus');
    const res = await createApp(token, { status: 'Ghosted' });
    expect(res.status).toBe(400);
  });

  test('rejects an invalid application link', async () => {
    const { token } = await createUser('badlink');
    const res = await createApp(token, { applicationLink: 'not a url' });
    expect(res.status).toBe(400);
  });

  test('returns 400 for a malformed ID', async () => {
    const { token } = await createUser('badid');
    const res = await request(app).get('/api/applications/12345').set(auth(token));
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Invalid ID format');
  });

  test('searches by company or role', async () => {
    const { token } = await createUser('search');
    await createApp(token, { company: 'Google', jobTitle: 'Software Intern' });
    await createApp(token, { company: 'Microsoft', jobTitle: 'Data Intern' });
    await createApp(token, { company: 'Amazon', jobTitle: 'Backend Engineer' });

    const byRole = await request(app).get('/api/applications?q=intern').set(auth(token));
    expect(byRole.body.items).toHaveLength(2);

    const byCompany = await request(app).get('/api/applications?q=amazon').set(auth(token));
    expect(byCompany.body.items).toHaveLength(1);
    expect(byCompany.body.items[0].company).toBe('Amazon');
  });

  test('treats regex characters in search as plain text', async () => {
    const { token } = await createUser('regex');
    await createApp(token, { company: 'Google' });

    const res = await request(app).get('/api/applications?q=.*').set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(0);
  });

  test('filters by status', async () => {
    const { token } = await createUser('filter');
    await createApp(token, { status: 'Offer' });
    await createApp(token, { status: 'Applied' });

    const res = await request(app).get('/api/applications?status=Offer').set(auth(token));
    expect(res.body.items).toHaveLength(1);
    expect(res.body.items[0].status).toBe('Offer');
  });

  test('sorts by company name', async () => {
    const { token } = await createUser('sort');
    await createApp(token, { company: 'Zeta' });
    await createApp(token, { company: 'Alpha' });

    const res = await request(app).get('/api/applications?sort=company').set(auth(token));
    expect(res.body.items.map((i) => i.company)).toEqual(['Alpha', 'Zeta']);
  });

  test('paginates results', async () => {
    const { token } = await createUser('page');
    for (let i = 0; i < 3; i += 1) {
      await createApp(token, { company: `Company ${i}` });
    }

    const page1 = await request(app).get('/api/applications?limit=2&page=1').set(auth(token));
    const page2 = await request(app).get('/api/applications?limit=2&page=2').set(auth(token));

    expect(page1.body.items).toHaveLength(2);
    expect(page2.body.items).toHaveLength(1);
    expect(page1.body.pagination).toMatchObject({ total: 3, pages: 2 });
  });

  test('deleting an application also deletes its interviews', async () => {
    const { token, user } = await createUser('cascade');
    const created = await createApp(token);
    const appId = created.body.application._id;

    await request(app)
      .post('/api/interviews')
      .set(auth(token))
      .send({ application: appId, roundName: 'Round 1', scheduledAt: futureDate(3) });

    await request(app).delete(`/api/applications/${appId}`).set(auth(token));

    const remaining = await Interview.countDocuments({
      application: new mongoose.Types.ObjectId(appId),
      owner: user._id,
    });
    expect(remaining).toBe(0);
  });
});

describe('Ownership checks', () => {
  test('a user cannot read, update or delete another user\'s application', async () => {
    const owner = await createUser('owner');
    const intruder = await createUser('intruder');
    const created = await createApp(owner.token, { company: 'Private Co' });
    const id = created.body.application._id;

    const read = await request(app).get(`/api/applications/${id}`).set(auth(intruder.token));
    const update = await request(app)
      .put(`/api/applications/${id}`)
      .set(auth(intruder.token))
      .send({ status: 'Rejected' });
    const remove = await request(app).delete(`/api/applications/${id}`).set(auth(intruder.token));

    expect(read.status).toBe(404);
    expect(update.status).toBe(404);
    expect(remove.status).toBe(404);

    const stillThere = await request(app).get(`/api/applications/${id}`).set(auth(owner.token));
    expect(stillThere.body.application.company).toBe('Private Co');
    expect(stillThere.body.application.status).toBe('Applied');
  });

  test('a user only lists their own applications', async () => {
    const a = await createUser('lista');
    const b = await createUser('listb');
    await createApp(a.token, { company: 'A Corp' });
    await createApp(b.token, { company: 'B Corp' });

    const res = await request(app).get('/api/applications').set(auth(a.token));
    expect(res.body.items).toHaveLength(1);
    expect(res.body.items[0].company).toBe('A Corp');
  });
});
