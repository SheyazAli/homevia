// These tests delete users, so they must never use the real database.
// Values set here win over the ones in .env.
process.env.DB_NAME = 'homevia_identity_test';
process.env.JWT_SECRET = 'only-for-tests-only-for-tests-only-for-tests';
