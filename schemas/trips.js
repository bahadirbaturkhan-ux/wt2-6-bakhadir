const countries = require('./countries.json');
const statuses = ['planned', 'ongoing', 'done'];
const sorts = ['startDate', 'title', 'budget', 'country'];
const trip = {
  title: { type: 'string', required: true, min: 2, max: 120 },
  country: { type: 'enum', required: true, options: countries, uppercase: true, message: 'Choose an ISO country code.' },
  startDate: { type: 'date', required: true },
  endDate: { type: 'date', required: true },
  budget: { type: 'number', min: 0, max: 1e12, required: true },
  status: { type: 'enum', required: true, options: statuses }
};
const query = {
  q: { type: 'string', min: 0, max: 120, allowBlank: true },
  status: { type: 'enum', options: statuses, allowBlank: true },
  sort: { type: 'enum', options: sorts },
  order: { type: 'enum', options: ['asc', 'desc'] },
  page: { type: 'integer', min: 1, max: 1e6 },
  limit: { type: 'integer', min: 1, max: 100 }
};
module.exports = { trip, query, statuses, sorts, countries };
