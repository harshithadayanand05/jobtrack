const { request, app, createUser, auth, futureDate } = require('./helpers');

const makeApplication = async (token) => {
  const res = await request(app)
    .post('/api/applications')
    .set(auth(token))
    .send({ company: 'Interview Co', jobTitle: 'Intern' });
  return res.body.application._id;
};

describe('Interview management', () => {
  test('creates an interview round linked to an application', async () => {
    const { token } = await createUser('iv1');
    const appId = await makeApplication(token);

    const res = await request(app)
      .post('/api/interviews')
      .set(auth(token))
      .send({ application: appId, roundName: 'Technical', scheduledAt: futureDate(2), location: 'Zoom' });

    expect(res.status).toBe(201);
    expect(res.body.interview.roundName).toBe('Technical');
    expect(res.body.interview.application.company).toBe('Interview Co');
    expect(res.body.interview.outcome).toBe('Pending');
  });

  test('rejects an interview with a missing round name', async () => {
    const { token } = await createUser('iv2');
    const appId = await makeApplication(token);

    const res = await request(app)
      .post('/api/interviews')
      .set(auth(token))
      .send({ application: appId, scheduledAt: futureDate(2) });

    expect(res.status).toBe(400);
    expect(res.body.details.some((d) => d.field === 'roundName')).toBe(true);
  });

  test('rejects an interview with an invalid date', async () => {
    const { token } = await createUser('iv3');
    const appId = await makeApplication(token);

    const res = await request(app)
      .post('/api/interviews')
      .set(auth(token))
      .send({ application: appId, roundName: 'HR', scheduledAt: 'next tuesday-ish' });

    expect(res.status).toBe(400);
  });

  test('cannot attach an interview to another user\'s application', async () => {
    const owner = await createUser('ivowner');
    const intruder = await createUser('ivintruder');
    const appId = await makeApplication(owner.token);

    const res = await request(app)
      .post('/api/interviews')
      .set(auth(intruder.token))
      .send({ application: appId, roundName: 'Round 1', scheduledAt: futureDate(2) });

    expect(res.status).toBe(404);
  });

  test('updates an interview outcome and feedback', async () => {
    const { token } = await createUser('iv4');
    const appId = await makeApplication(token);
    const created = await request(app)
      .post('/api/interviews')
      .set(auth(token))
      .send({ application: appId, roundName: 'Round 1', scheduledAt: futureDate(2) });
    const id = created.body.interview._id;

    const res = await request(app)
      .put(`/api/interviews/${id}`)
      .set(auth(token))
      .send({ outcome: 'Passed', feedback: 'Strong problem solving' });

    expect(res.status).toBe(200);
    expect(res.body.interview.outcome).toBe('Passed');
    expect(res.body.interview.feedback).toBe('Strong problem solving');
  });

  test('lists interviews filtered by application', async () => {
    const { token } = await createUser('iv5');
    const appA = await makeApplication(token);
    const appB = await makeApplication(token);

    await request(app).post('/api/interviews').set(auth(token))
      .send({ application: appA, roundName: 'A1', scheduledAt: futureDate(1) });
    await request(app).post('/api/interviews').set(auth(token))
      .send({ application: appB, roundName: 'B1', scheduledAt: futureDate(1) });

    const res = await request(app).get(`/api/interviews?application=${appA}`).set(auth(token));
    expect(res.body.interviews).toHaveLength(1);
    expect(res.body.interviews[0].roundName).toBe('A1');
  });

  test('deletes an interview', async () => {
    const { token } = await createUser('iv6');
    const appId = await makeApplication(token);
    const created = await request(app)
      .post('/api/interviews')
      .set(auth(token))
      .send({ application: appId, roundName: 'Round 1', scheduledAt: futureDate(2) });

    const res = await request(app)
      .delete(`/api/interviews/${created.body.interview._id}`)
      .set(auth(token));
    expect(res.status).toBe(200);

    const list = await request(app).get('/api/interviews').set(auth(token));
    expect(list.body.interviews).toHaveLength(0);
  });
});
