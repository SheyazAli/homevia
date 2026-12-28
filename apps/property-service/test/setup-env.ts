// These tests delete properties, so they must never use the real database.
// Values set here win over the ones in .env.
process.env.MONGO_URL = 'mongodb://localhost:27017/homevia_property_test';
process.env.JWT_SECRET = 'only-for-tests-only-for-tests-only-for-tests';
