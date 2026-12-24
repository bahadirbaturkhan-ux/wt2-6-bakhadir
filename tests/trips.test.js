const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const request = require('supertest');
const { validate } = require('../middlewares/validate');
const seed = require('../data/trips.json');
let client, dir;
const trip = { title: 'Steppe field trip', country: 'KZ', startDate: '2028-02-28', endDate: '2028-02-29', budget: '77000', status: 'planned' };
describe('Trip catalogue', () => {
  before(async () => {
    dir = await fs.mkdtemp(path.join(os.tmpdir(), 'travel-a2-'));
    process.env.TRIPS_FILE = path.join(dir, 'trips.json');
    process.env.HISTORY_FILE = path.join(dir, 'history.json');
    await fs.writeFile(process.env.TRIPS_FILE, JSON.stringify(seed));
    client = request(require('../app'));
  });
  after(() => fs.rm(dir, { recursive: true, force: true }));
  it('serves all seeded trips by default and returns one by id', async () => {
    const list = await client.get('/api/trips').expect(200);
    assert.equal(list.body.length, seed.length);
    assert.deepEqual((await client.get('/api/trips/' + seed[0].id).expect(200)).body, seed[0]);
  });
  it('combines case-insensitive search, enum filters and numeric descending sort', async () => {
    const list = await client.get('/api/trips?q=a&status=planned&sort=budget&order=desc').expect(200);
    const expected = seed.filter(t => t.status === 'planned' && [t.title,t.country,t.status].some(s => s.toLowerCase().includes('a'))).sort((a,b)=>b.budget-a.budget);
    assert.deepEqual(list.body, expected);
    const lower = await client.get('/api/trips?q=issyk').expect(200);
    assert.match(lower.body[0].title, /Issyk/);
  });
  it('rejects invalid queries in HTML and JSON and retains filters in pagination', async () => {
    for (const query of ['sort=foo','order=sideways','status=late','limit=0','page=1.5','sort=']) {
      await client.get('/api/trips?' + query).expect(400).expect('Content-Type', /json/);
      await client.get('/trips?' + query).expect(400).expect('Content-Type', /html/);
    }
    const page = await client.get('/trips?status=planned&sort=budget&order=desc&limit=2').expect(200);
    assert.match(page.text, /status=planned&amp;sort=budget&amp;order=desc&amp;limit=2&amp;page=2/);
    assert.match(page.text, /value="planned" selected/);
  });
  it('shows all field errors and keeps submitted values', async () => {
    const bad = await client.post('/trips').type('form').send({ ...trip, country:'XX',startDate:'2027-02-29',budget:'-2' }).expect(400);
    for (const hint of ['Choose an ISO','real calendar date','valid number','Steppe field trip']) assert.ok(bad.text.includes(hint));
  });
  it('applies the date and uniqueness rules without writing invalid trips', async () => {
    await client.post('/trips').type('form').send({ ...trip, endDate:'2027-01-01' }).expect(400);
    const duplicate = await client.post('/trips').type('form').send({ ...seed[0],title:seed[0].title.toUpperCase() }).expect(409);
    assert.match(duplicate.text, /already exists/);
    assert.equal((await client.get('/api/trips')).body.length, seed.length);
  });
  it('persists CRUD changes, retains identity, escapes titles, and uses 303 redirects', async () => {
    const title = '<script>alert(1)</script>';
    const created = await client.post('/trips').type('form').send({ ...trip, title }).expect(303);
    const url = created.headers.location.split('?')[0];
    const detail = await client.get(created.headers.location).expect(200);
    assert.ok(detail.text.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
    assert.ok(!detail.text.includes(title));
    const original = (await client.get('/api'+url)).body;
    assert.ok(JSON.parse(await fs.readFile(process.env.TRIPS_FILE)).some(t => t.id===original.id));
    assert.match((await client.get(url+'/edit').expect(200)).text, /77000/);
    await client.post(url).type('form').send({ ...trip, budget:'0' }).expect(303).expect('Location',url+'?msg=updated');
    const updated = (await client.get('/api'+url)).body;
    assert.equal(updated.createdAt, original.createdAt);
    assert.equal(updated.budget, 0);
    await client.post(url+'/delete').expect(303).expect('Location','/trips?msg=deleted');
    assert.equal((await client.get('/api'+url).expect(404)).body.error, 'NotFound');
  });
  it('handles missing pages, objects and edit/delete targets', async () => {
    for(const route of ['/missing','/trips/missing','/trips/missing/edit']) await client.get(route).expect(404).expect('Content-Type',/html/);
    await client.post('/trips/missing/delete').expect(404);
    await client.get('/api/missing').expect(404).expect('Content-Type',/json/);
    for(const route of ['/about','/trips/new','/calculator']) await client.get(route).expect(200);
  });
  it('returns structured errors for the A1 calculation', async () => {
    const bad = await client.get('/api/calculate?passengers=0').expect(400);
    assert.ok(bad.body.details.passengers);
    await client.get('/calculator?passengers=0').expect(400);
  });
});
it('validator rejects fractional integers and collects multiple errors', () => {
  const schema = { count:{type:'integer',min:1,max:8}, day:{type:'date',required:true} };
  validate(schema)({body:{count:'2.5',day:'2026-02-30'}},{},err=>{
    assert.equal(err.status,400);
    assert.deepEqual(Object.keys(err.details),['count','day']);
  });
});
