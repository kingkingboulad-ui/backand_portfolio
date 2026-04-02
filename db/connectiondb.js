


const mysql = require('mysql2');

const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: "",
    database: 'my_portfiolio',

});


db.getConnection((err, connection) => {
    if (err) console.error("Error connecting to the database:" + err.message);
     else console.log("Successfully connected to the MySQL database!");connection.release();

});



module.exports = db.promise();