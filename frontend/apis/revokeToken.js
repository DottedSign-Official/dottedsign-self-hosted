function revokeToken(refreshToken) {
  if (!refreshToken) {
    return Promise.resolve();
  }

  return fetch(`${process.env.BACKEND_HOST}/oauth/revoke`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-type": "application/json",
    },
    body: JSON.stringify({
      token: refreshToken,
      token_type_hint: "refresh_token",
      client_id: process.env.AUTH_CLIENT_ID,
      client_secret: process.env.AUTH_CLIENT_SECRET,
    }),
  })
    .then((response) => {
      if (!response.ok) {
        console.warn(
          new Error(`Token revocation failed with status ${response.status}`),
        );
      }
      return response;
    })
    .catch((error) => {
      console.warn(error);
    });
}

module.exports = revokeToken;
