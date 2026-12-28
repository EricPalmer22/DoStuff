/**
 * The social server (see server/DEPLOY.md). For local testing, a development build can use
 * http://<your-laptop-ip>:3000; release builds need https, because Android blocks plain HTTP.
 */
export const API_URL = 'https://dostuff.kandimaker.com';

/** How many days of activity the app publishes, and the feed shows. */
export const ACTIVITY_DAYS = 7;
