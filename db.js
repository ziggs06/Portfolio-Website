import mysql from 'mysql2';
import dotenv from 'dotenv';

dotenv.config()

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
}).promise()

export async function getEmailAddrs() {
  const [rows] = await pool.query("SELECT * FROM users")
  return rows;
}

export async function getEmailAddr(id) {
  const [rows] = await pool.query(`
    SELECT *
    FROM users
    WHERE id = ?
    `, [id]);
  return rows[0]
}

export async function newEmailAddr(email){
  const [result] = await pool.query(`
    INSERT INTO users (email)
    VALUES(?)
    `,[email]);
  const id = result.insertId
  return getEmailAddr(id)
}

