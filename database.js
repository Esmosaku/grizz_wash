const Database = require('better-sqlite3');
const { machine } = require('node:os');

//Create and open the database
const db = new Database('laundry.db')

db.pragma('foreign_keys = ON');

//Create the table if it does not exist
db.exec(`
    CREATE TABLE IF NOT EXISTS machine(
    hall TEXT,
    roomNumber TEXT,
    washer INTEGER,
    dryer INTEGER,
    PRIMARY KEY (hall, roomNumber)
    );

    CREATE TABLE IF NOT EXISTS broken(
    hall text,
    roomNumber INTEGER,
    brokenWasher INTEGER,
    brokenDryer INTEGER,
    FOREIGN KEY (hall, roomNumber) REFERENCES machine(hall, roomNumber) 
    on UPDATE CASCADE 
    on DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS usage(
    hall TEXT ,
    roomNumber TEXT,
    washerUsed INTEGER,
    dryerUsed INTEGER,
    FOREIGN KEY (hall, roomNumber) REFERENCES machine(hall, roomNumber) 
    on UPDATE CASCADE 
    on DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS users(
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL
    );
`);

const insert = db.prepare(`
    INSERT OR IGNORE INTO machine (hall, roomNumber, washer, dryer) VALUES (?, ?, ?, ?)
`);

const insertMultiple = db.transaction((machine) => {
    for (const each of machine){
        insert.run(each.hall, each.roomNumber, each.washer, each.dryer);
    }
});

const machineList = [
    {hall: "Oppenheimer", roomNumber: "014", washer: 2, dryer: 2},
    {hall: "Oppenheimer", roomNumber: "213", washer: 1, dryer: 1},
    {hall: "Oppenheimer", roomNumber: "311", washer: 1, dryer: 1},
    {hall: "Anderson & Langdon", roomNumber: "002", washer: 2, dryer: 2},
    {hall: "Anderson & Langdon", roomNumber: "107", washer: 3, dryer: 3},
    {hall: "Anderson & Langdon", roomNumber: "107", washer: 3, dryer: 3},
    {hall: "Anderson & Langdon", roomNumber: "323", washer: 1, dryer: 1},
    {hall: "Harrington", roomNumber: "011", washer: 1, dryer: 1},
    {hall: "Harrington", roomNumber: "311", washer: 1, dryer: 1},
    {hall: "Harrington", roomNumber: "211", washer: 1, dryer: 1},
    {hall: "Schiff", roomNumber: "021", washer: 3, dryer: 3},
    {hall: "Schiff", roomNumber: "221", washer: 3, dryer: 3},
    {hall: "Smith", roomNumber: "103", washer: 3, dryer: 3},
    {hall: "Smith", roomNumber: "127", washer: 3, dryer: 3},
    {hall: "Trimble", roomNumber: "008", washer: 2, dryer: 2},
    {hall: "Trimble", roomNumber: "108", washer: 2, dryer: 2},
    {hall: "Trimble", roomNumber: "122", washer: 2, dryer: 2},
    {hall: "Trimble", roomNumber: "208", washer: 2, dryer: 2},
    {hall: "Trimble", roomNumber: "214", washer: 2, dryer: 2},
    {hall: "Trimble", roomNumber: "316", washer: 1, dryer: 1},
    {hall: "Trimble", roomNumber: "308", washer: 2, dryer: 2},
    {hall: "Todd & Phibs", roomNumber: "023", washer: 2, dryer: 2},
    {hall: "Todd & Phibs", roomNumber: "117", washer: 2, dryer: 2},
    {hall: "Todd & Phibs", roomNumber: "217", washer: 2, dryer: 2},
    {hall: "Todd & Phibs", roomNumber: "317", washer: 2, dryer: 2},
    {hall: "Regester", roomNumber: "016", washer: 2, dryer: 2},
    {hall: "Regester", roomNumber: "119", washer: 4, dryer: 4},
    {hall: "Seward", roomNumber: "115", washer: 3, dryer: 3},
    {hall: "Seward", roomNumber: "215", washer: 3, dryer: 3},
    {hall: "Seward", roomNumber: "315", washer: 3, dryer: 3},
    {hall: "Seward", roomNumber: "415", washer: 3, dryer: 3}
];

insertMultiple(machineList);

module.exports = db;