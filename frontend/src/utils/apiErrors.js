// Turn an Axios error from an auth request into a specific, human message.
export function describeAuthError(err) {
  // No HTTP response at all: backend down, wrong URL, CORS/network failure, timeout.
  if (!err?.response) {
    return 'Cannot reach the server. Make sure the backend is running on port 5000, then try again.';
  }
  const { status, data } = err.response;
  const serverMsg = data?.error || data?.message;

  if (status === 401) return 'Wrong email or password.';
  if (status === 400) return serverMsg || 'Please enter both your email and password.';
  if (status === 503 || data?.code === 'DB_UNAVAILABLE') {
    return 'The server is up but cannot reach the database right now. Please try again in a few seconds.';
  }
  if (status === 502 || status === 504) {
    return 'Cannot reach the server (the dev proxy got no answer from the backend). Check that it is running on port 5000.';
  }
  if (status >= 500) return `Server error (${status}) while signing in. Please try again.`;
  return serverMsg || `Sign-in failed (HTTP ${status}).`;
}
