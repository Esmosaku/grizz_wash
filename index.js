const express = require('express');
const path = require('path');
const db = require('./backend/db/database');

const app = express();
const PORT = 3000;

app.use(express.json());


app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend','landingPage.html'))
});
app.use(express.static(path.join(__dirname, 'frontend')));




//GET route - to fetch all rows from the table
app.get('/api/machines', (req, res) => {
    const statement = db.prepare('SELECT * FROM machine');
    const machines = statement.all();
    res.json(machines)
});

//UPDATE a row in usage and machines

app.patch('/api/brokens/:hall/:roomNumber', (req, res) => {
    const {hall, roomNumber} = req.params;
    const {brokenWasher, brokenDryer} = req.body;

    const statement = db.prepare(`
        UPDATE broken 
        SET brokenWasher = COALESCE (?, brokenWasher),
            brokenDryer =COALESCE (?, brokenDryer)
        `)
});
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));



