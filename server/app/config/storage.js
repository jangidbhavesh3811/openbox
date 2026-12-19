// How much each user may store in total. Change it with STORAGE_QUOTA_MB in your .env file.
// The default is 1024 MB (1 GB). Remember: the free NeonDB plan also has only about 1 GB for the WHOLE database,
// shared by all users, so one user filling their limit would fill the database.
const QUOTA_MB = Number(process.env.STORAGE_QUOTA_MB) || 1024;

module.exports = { QUOTA_MB, QUOTA_BYTES: QUOTA_MB * 1024 * 1024 };
