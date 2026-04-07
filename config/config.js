import pkg from "pg";
const { Pool } = pkg;

const pool = new Pool({
  host: "localhost",
  user: "postgres",
  password: "Anluni45811",
  database: "joyas",
  port: 5432,
  allowExitOnIdle: true,
});

export default pool;

