const Database = require('better-sqlite3');

//Create and open the database
const db = new Database('./laundry_database.db')

db.pragma('foreign_keys = ON');

//Create the table if it does not exist
db.exec(`
    CREATE TABLE IF NOT EXISTS machine(
    hall TEXT,
    roomNumber INTEGER,
    washer INTEGER,
    dryer INTEGER,
    PRIMARY KEY (hall, roomNumber)
    );

    CREATE TABLE IF NOT EXISTS broken(
    hall text,
    roomNumber integer,
    brokenWasher integer,
    brokenDryer integer,
    foreign key (hall, roomNumber) references machine(hall, roomNumber) 
    on update CASCADE 
    on DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS usage(
    hall text ,
    roomNumber integer,
    washerUsed integer,
    dryerUsed integer,
    foreign key (hall, roomNumber) references machine(hall, roomNumber) 
    on update CASCADE 
    on DELETE CASCADE
    );
`);

module.exports = db;