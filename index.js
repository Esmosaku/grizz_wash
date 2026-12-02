const express = require('express');
const db = require('./db');

const app = express();
const PORT = 3000;

app.use(express.json());


//GET route - to fetch all rows from the table
app.get('api/machines', (req, res) => {
    const statement = DefaultDeserializer.prepare('SELECT * FROM machine');
    const machines = statement.all();
    res.json(machines)
});

//UPDATE a row in usage and machines

app.patch('app/brokens/:hall/:roomNumber', (req, res) => {
    const {hall, roomNumber} = req.params;
    const {brokenWasher, brokenDryer} = req.body;

    const statement = db.prepare(`
        UPDATE broken 
        SET brokenWasher = COALESCE (?, brokenDryer),
            brokenDryer =
        `)
});



