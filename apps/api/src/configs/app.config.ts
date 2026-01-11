/* eslint-disable node/prefer-global/process */
export const SERVER_PORT = process.env.PORT ? Number.parseInt(process.env.PORT) : 5000
