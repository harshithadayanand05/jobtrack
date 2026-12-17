const { request, app, createUser, auth, futureDate } = require('./helpers');

const createApp = (token, data) =>
  request(app)
    .post('/api/applications')
    .set(auth(token))
    .send({ company: 'Co', jobTitle: 'Role', ...data });

describe('Dashboard statistics', () => {
  test('returns zeroed statistics for a new user', async () => {
    const { token } = await createUser('empty');
    const res = await request(app).get('/api/dashboard/stats').set(auth(token));

    expect(res.status).toBe(200);
    expect(res.body.totals).toMatchObject({
      total: 0,
      inProgress: 0,
      interviewInvitations: 0,
      offers: 0,
      rejected: 0,
      overdue: 0,
    });
    expect(res.body.statusDistribution).toHaveLength(6);
    expect(res.body.monthlyActivity).toHaveLength(6);
  });

  test('calculates totals, status counts and overdue items from the database', async () => {
    const { token } = await createUser('stats');
    await createApp(token, { status: 'Applied', deadline: '2020-01-01' });   // overdue
    await createApp(token, { status: 'Interview' });
    await createApp(token, { status: 'Offer' });
    await createApp(token, { status: 'Rejected' });

    const res = await request(app).get('/api/dashboard/stats').set(auth(token));
    const { totals, statusDistribution, monthlyActivity } = res.body;

    expect(totals.total).toBe(4);
    expect(totals.inProgress).toBe(2);            // Applied + Interview
    expect(totals.interviewInvitations).toBe(2);  // Interview + Offer
    expect(totals.offers).toBe(1);
    expect(totals.rejected).toBe(1);
    expect(totals.overdue).toBe(1);

    const countFor = (s) => statusDistribution.find((x) => x.status === s).count;
    expect(countFor('Applied')).toBe(1);
    expect(countFor('Wishlist')).toBe(0);

    const monthlySum = monthlyActivity.reduce((sum, m) => sum + m.count, 0);
    expect(monthlySum).toBe(4);
  });

  test('lists upcoming deadlines and upcoming interviews', async () => {
    const { token } = await createUser('upcoming');
    const soon = await createApp(token, { company: 'Soon Co', deadline: futureDate(5) });
    await createApp(token, { company: 'Far Co', deadline: futureDate(90) });

    await request(app)
      .post('/api/interviews')
      .set(auth(token))
      .send({ application: soon.body.application._id, roundName: 'HR', scheduledAt: futureDate(3) });

    const res = await request(app).get('/api/dashboard/stats').set(auth(token));

    expect(res.body.upcomingDeadlines.map((a) => a.company)).toEqual(['Soon Co']);
    expect(res.body.upcomingInterviews).toHaveLength(1);
    expect(res.body.upcomingInterviews[0].application.company).toBe('Soon Co');
  });

  test('statistics only include the signed-in user\'s data', async () => {
    const a = await createUser('statsA');
    const b = await createUser('statsB');
    await createApp(a.token, { status: 'Offer' });
    await createApp(b.token, { status: 'Offer' });
    await createApp(b.token, { status: 'Offer' });

    const res = await request(app).get('/api/dashboard/stats').set(auth(a.token));
    expect(res.body.totals.total).toBe(1);
    expect(res.body.totals.offers).toBe(1);
  });
});
