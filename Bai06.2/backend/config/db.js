const mysql = require('mysql2');

if (!process.env.DB_PASS) {
  console.log('DB error: missing DB_PASS environment variable');
}

const db = mysql.createConnection({
  host: 'mysql-16b7e0ab-anhanh190205-8701.g.aivencloud.com',
  port: '25093',
  user: 'avnadmin',
  password:  process.env.DB_PASS,
  database: 'auth_app'
});


db.connect(err => {
  if (err) {
    console.log('DB error:', err);
  } else {
    console.log('MySQL connected');
  }
});

module.exports = db;
