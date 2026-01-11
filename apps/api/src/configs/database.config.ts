/* eslint-disable node/prefer-global/process */
export const DATABASE_URL = process.env.DB_URL || 'mysql://root:root@localhost:3306/glosarium'
