FROM node:22.23.4-bookworm-slim AS base

ARG WORKDIR=/app
WORKDIR ${WORKDIR}

FROM base AS deps
ENV NODE_ENV=dev
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --production=false

FROM deps AS build
COPY . .
RUN yarn build \
  && rm -rf .next/cache

FROM build AS test

FROM base AS final
# ARG scope ends with the stage that declares it; redeclare here so
# --build-arg values reach ENV and LABEL in the final image.
ARG VERSION=unknown
ARG BRANCH=unknown
ARG COMMIT=unknown
ARG NODE_ENV=production
ENV NODE_ENV=$NODE_ENV
ENV ENV=$ENV
ENV VERSION=$VERSION

COPY package.json yarn.lock ./
RUN apt-get update \
  && apt-get install -y --no-install-recommends curl \
  && rm -rf /var/lib/apt/lists/* \
  && yarn install --frozen-lockfile --production --ignore-scripts \
  && yarn cache clean

COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/static ./static
COPY --from=build /app/server.js ./server.js
COPY --from=build /app/helpers ./helpers
COPY --from=build /app/apis ./apis
COPY --from=build /app/next.config.js ./next.config.js
COPY --from=build /app/next-i18next.config.js ./next-i18next.config.js

LABEL branch=$BRANCH commit=$COMMIT env=$ENV version=$VERSION

EXPOSE 3000

CMD [ "yarn", "start" ]
