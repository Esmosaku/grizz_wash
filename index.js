const express = require('express');
const db = require('./database');

const app = express();

app.use(express.json());

" ---- MACHINE OPERATIONS ---"

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend','landingPage.html'))
});
app.use(express.static(path.join(__dirname, 'frontend')));




//GET route - to fetch all rows from the table
app.get('/api/machines', (req, res) => {
    const statement = db.prepare('SELECT * FROM machine');
    const machines = statement.all();
    res.json(machines);
});

//GET route - fetch the number of washers in a specific dorm and room.
app.get('/api/machines/:hall/:roomNumber', (req, res) => {
    const {hall, roomNumber}  = req.params;
    const statement = db.prepare('SELECT washer FROM machine WHERE hall = ? AND roomNumber = ?');
    const washers = statement.get(hall, roomNumber);
    return res.json(washers);
});

//GET route - fetch the number of dryers in a specific dorm and room.
app.get('/api/machines/:hall/:roomNumber', (req, res) => {
    const {hall, roomNumber} = req.params;
    const statement = db.prepare('SELECT dryer FROM machine WHERE hall = ? AND roomNumber = ?');
    const dryers = statement.get (hall, roomNumber);
    return res.json(dryers);
})

" --- BROKEN OPERATIONS ---"

//UPDATE a row in the brokens table
app.patch('/api/brokens/:hall/:roomNumber', (req, res) => {
    const {hall, roomNumber} = req.params;
    const {brokenWasher, brokenDryer} = req.body;

    const statement = db.prepare(`
        UPDATE broken 
        SET brokenWasher = COALESCE (?, brokenDryer),
            brokenDryer = COALESCE (brokenWasher, ?)
        WHERE hall = ? AND roomNumber = ?
    `);

    const result = statement.run(
        brokenWasher ?? null,
        brokenDryer ?? null,
        hall,
        roomNumber
    );

    if (result.changes == 0){
        return res.status(404).json({error: 'Broken table not found'});
    }

    res.json({updated: true, hall, roomNumber});
});
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));


//GET route - get the number of broken washers in a specific dorm and room
app.get('/api/brokens/:hall/:roomNumber', (req, res) => {
    const {hall, roomNumber} = req.params;
    const statement = db.prepare('SELECT brokenWasher FROM broken WHERE hall = ? AND roomNumber = ?');
    const washers_broken = statement.get(hall, roomNumber);
    return res.json(washers_broken);
});

//GET route - get the number of broken dryers in a specific dorm and room
app.get('/api/brokens/:hall/:roomNumber', (req, res) => {
    const {hall, roomNumber} = req.params;
    const statement = db.prepare('SELECT brokenDryer FROM broken WHERE hall = ? AND roomNumber = ?');
    const dryers_broken = statement.get(hall, roomNumber);
    return res.json(dryers_broken);
});


"--- USAGE OPERATIONS ----"

//UPDATE a row in the usage table
app.patch('/api/usages/:hall/:roomNumber', (req, res) => {
    const {hall, roomNumber} = req.params;
    const {washerUsed, dryerUsed} = req.body;

    const statement = db.prepare(`
        UPDATE usage
        SET washerUsed = COALESCE (?, dryerUsed),
            dryerUsed = COALESCE (dryerUsed, ?)
        WHERE hall = ? AND roomNumber = ?
        `);

    const result = statement.run(
        washerUsed ?? null,
        dryerUsed ?? null,
        hall,
        roomNumber
    );

    if(result.changes == 0){
        return res.status(404).json({error: 'Usage table not found'});
    }

    res.join({updated: true, hall, roomNumber});
});

//GET route - get the number of washers that are in use
app.get('/api/usages/:hall/:roomNumber', (req, res) => {
    const {hall, roomNumber} = req.params;
    const statement = db.prepare('SELECT washerUsed FROM usage WHERE hall = ? AND roomNumber = ?');
    const washers_in_use = statement.get(hall, roomNumber);
    return res.json(washers_in_use);
});

//GET route - get the number of dryers that are in use 
app.get('/api/usages/:hall/:roomNumber', (req, res) => {
    const {hall, roomNumber} = req.params;
    const statement = db.prepare('SELECT dryerUsed FROM usage WHERE hall = ? AND roomNumber = ?');
    const dryers_in_use = statement.get(hall, roomNumber);
    return res.json(dryers_in_use);
});


app.listen(3000, () => {
    console.log('Server running on the http://localhost:3000');
})
