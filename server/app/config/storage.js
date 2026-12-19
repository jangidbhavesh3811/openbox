// How much each user may store in total. Change it with STORAGE_QUOTA_MB in your .env file.
// (The free NeonDB plan has 1 GB for the whole database, shared by all users.)
const QUOTA_MB = Number(process.env.STORAGE_QUOTA_MB) || 100;

module.exports = { QUOTA_MB, QUOTA_BYTES: QUOTA_MB * 1024 * 1024 };
