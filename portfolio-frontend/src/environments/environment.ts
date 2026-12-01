/**
 * Production settings. `apiUrl` is the deployed Portfolio.API base URL (no trailing slash).
 * Leave it empty to run without the API: the contact form then falls back to opening the visitor's email app.
 */
export const environment = {
  production: true,
  apiUrl: '', // TODO: set to the deployed API, e.g. https://portfolio-api.onrender.com
};
