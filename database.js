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
    hall TEXT,
    roomNumber TEXT,
    brokenWasher INTEGER,
    brokenDryer INTEGER,
    PRIMARY KEY (hall, roomNumber),
    FOREIGN KEY (hall, roomNumber) REFERENCES machine(hall, roomNumber)
        ON UPDATE CASCADE
        ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS usage(
    hall TEXT ,
    roomNumber TEXT,
    washerUsed INTEGER,
    dryerUsed INTEGER,
    PRIMARY KEY (hall, roomNumber),
    FOREIGN KEY (hall, roomNumber) REFERENCES machine(hall, roomNumber)
        ON UPDATE CASCADE
        ON DELETE CASCADE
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

const insertBroken = db.prepare(`
    INSERT OR IGNORE INTO broken (hall, roomNumber, brokenWasher, brokenDryer) VALUES (?, ?, ?, ?)
    `);

const insertUsage = db.prepare (`
    INSERT OR IGNORE INTO usage (hall, roomNumber, washerUsed, dryerUsed) VALUES (?, ?, ?, ?)
    `);

const insertMultiple = db.transaction((machine) => {
    for (const each of machine){
        insert.run(each.hall, each.roomNumber, each.washer, each.dryer);
    }
});

const insertMultiple_broken = db.transaction((broken) => {
    for (const each of broken){
        insertBroken.run(each.hall, each.roomNumber, each.brokenWasher, each.brokenDryer);
    }
});

const insertMultiplt_usage = db.transaction((usage) => {
    for (const each of usage){
        insertUsage.run(each.hall, each.roomNumber, each.washerUsed, each.dryerUsed);
    }
});

const machineList = [
    {hall: "Oppenheimer", roomNumber: "014", washer: 2, dryer: 2},
    {hall: "Oppenheimer", roomNumber: "213", washer: 1, dryer: 1},
    {hall: "Oppenheimer", roomNumber: "311", washer: 1, dryer: 1},
    {hall: "Anderson & Langdon", roomNumber: "002", washer: 2, dryer: 2},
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

const machineList_2 = [
    {hall: "Oppenheimer", roomNumber: "014", brokenWasher: 0, brokenDryer: 0},
    {hall: "Oppenheimer", roomNumber: "213", brokenWasher: 0, brokenDryer: 0},
    {hall: "Oppenheimer", roomNumber: "311", brokenWasher: 0, brokenDryer: 0},
    {hall: "Anderson & Langdon", roomNumber: "002", brokenWasher: 0, brokenDryer: 0},
    {hall: "Anderson & Langdon", roomNumber: "107", brokenWasher: 0, brokenDryer: 0},
    {hall: "Anderson & Langdon", roomNumber: "323", brokenWasher: 0, brokenDryer: 0},
    {hall: "Harrington", roomNumber: "011", brokenWasher: 0, brokenDryer: 0},
    {hall: "Harrington", roomNumber: "311", brokenWasher: 0, brokenDryer: 0},
    {hall: "Harrington", roomNumber: "211", brokenWasher: 0, brokenDryer: 0},
    {hall: "Schiff", roomNumber: "021", brokenWasher: 0, brokenDryer: 0},
    {hall: "Schiff", roomNumber: "221", brokenWasher: 0, brokenDryer: 0},
    {hall: "Smith", roomNumber: "103", brokenWasher: 0, brokenDryer: 0},
    {hall: "Smith", roomNumber: "127", brokenWasher: 0, brokenDryer: 0},
    {hall: "Trimble", roomNumber: "008", brokenWasher: 0, brokenDryer: 0},
    {hall: "Trimble", roomNumber: "108", brokenWasher: 0, brokenDryer: 0},
    {hall: "Trimble", roomNumber: "122", brokenWasher: 0, brokenDryer: 0},
    {hall: "Trimble", roomNumber: "208", brokenWasher: 0, brokenDryer: 0},
    {hall: "Trimble", roomNumber: "214", brokenWasher: 0, brokenDryer: 0},
    {hall: "Trimble", roomNumber: "316", brokenWasher: 0, brokenDryer: 0},
    {hall: "Trimble", roomNumber: "308", brokenWasher: 0, brokenDryer: 0},
    {hall: "Todd & Phibs", roomNumber: "023", brokenWasher: 0, brokenDryer: 0},
    {hall: "Todd & Phibs", roomNumber: "117", brokenWasher: 0, brokenDryer: 0},
    {hall: "Todd & Phibs", roomNumber: "217", brokenWasher: 0, brokenDryer: 0},
    {hall: "Todd & Phibs", roomNumber: "317", brokenWasher: 0, brokenDryer: 0},
    {hall: "Regester", roomNumber: "016", brokenWasher: 0, brokenDryer: 0},
    {hall: "Regester", roomNumber: "119", brokenWasher: 0, brokenDryer: 0},
    {hall: "Seward", roomNumber: "115", brokenWasher: 0, brokenDryer: 0},
    {hall: "Seward", roomNumber: "215", brokenWasher: 0, brokenDryer: 0},
    {hall: "Seward", roomNumber: "315", brokenWasher: 0, brokenDryer: 0},
    {hall: "Seward", roomNumber: "415", brokenWasher: 0, brokenDryer: 0}
];

const machineList_3 = [
    {hall: "Oppenheimer", roomNumber: "014", washerUsed: 0, dryerUsed: 0},
    {hall: "Oppenheimer", roomNumber: "213", washerUsed: 0, dryerUsed: 0},
    {hall: "Oppenheimer", roomNumber: "311", washerUsed: 0, dryerUsed: 0},
    {hall: "Anderson & Langdon", roomNumber: "002", washerUsed: 0, dryerUsed: 0},
    {hall: "Anderson & Langdon", roomNumber: "107", washerUsed: 0, dryerUsed: 0},
    {hall: "Anderson & Langdon", roomNumber: "323", washerUsed: 0, dryerUsed: 0},
    {hall: "Harrington", roomNumber: "011", washerUsed: 0, dryerUsed: 0},
    {hall: "Harrington", roomNumber: "311", washerUsed: 0, dryerUsed: 0},
    {hall: "Harrington", roomNumber: "211", washerUsed: 0, dryerUsed: 0},
    {hall: "Schiff", roomNumber: "021", washerUsed: 0, dryerUsed: 0},
    {hall: "Schiff", roomNumber: "221", washerUsed: 0, dryerUsed: 0},
    {hall: "Smith", roomNumber: "103", washerUsed: 0, dryerUsed: 0},
    {hall: "Smith", roomNumber: "127", washerUsed: 0, dryerUsed: 0},
    {hall: "Trimble", roomNumber: "008", washerUsed: 0, dryerUsed: 0},
    {hall: "Trimble", roomNumber: "108", washerUsed: 0, dryerUsed: 0},
    {hall: "Trimble", roomNumber: "122", washerUsed: 0, dryerUsed: 0},
    {hall: "Trimble", roomNumber: "208", washerUsed: 0, dryerUsed: 0},
    {hall: "Trimble", roomNumber: "214", washerUsed: 0, dryerUsed: 0},
    {hall: "Trimble", roomNumber: "316", washerUsed: 0, dryerUsed: 0},
    {hall: "Trimble", roomNumber: "308", washerUsed: 0, dryerUsed: 0},
    {hall: "Todd & Phibs", roomNumber: "023", washerUsed: 0, dryerUsed: 0},
    {hall: "Todd & Phibs", roomNumber: "117", washerUsed: 0, dryerUsed: 0},
    {hall: "Todd & Phibs", roomNumber: "217", washerUsed: 0, dryerUsed: 0},
    {hall: "Todd & Phibs", roomNumber: "317", washerUsed: 0, dryerUsed: 0},
    {hall: "Regester", roomNumber: "016", washerUsed: 0, dryerUsed: 0},
    {hall: "Regester", roomNumber: "119", washerUsed: 0, dryerUsed: 0},
    {hall: "Seward", roomNumber: "115", washerUsed: 0, dryerUsed: 0},
    {hall: "Seward", roomNumber: "215", washerUsed: 0, dryerUsed: 0},
    {hall: "Seward", roomNumber: "315", washerUsed: 0, dryerUsed: 0},
    {hall: "Seward", roomNumber: "415", washerUsed: 0, dryerUsed: 0}
];

insertMultiple(machineList);
insertMultiple_broken(machineList_2);
insertMultiplt_usage(machineList_3);

module.exports = db;