const express = require('express');
const path = require('path');
const db = require('./database');
const bcrypt = require('bcrypt');

const app = express();
app.use(express.json());


app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend','landingPage.html'))
});
app.use(express.static(path.join(__dirname, 'frontend')));


" ---- MACHINE OPERATIONS ---"

//GET route - to fetch all rows from the table
app.get('/api/machines', (req, res) => {
    const statement = db.prepare('SELECT * FROM machine');
    const machines = statement.all();
    res.json(machines);
});

//GET route - fetch the number of washers in a specific dorm and room.
app.get('/api/machines/:hall/:roomNumber', (req, res) => {
    const {hall, roomNumber}  = req.params;
    const statement = db.prepare('SELECT washer, dryer FROM machine WHERE hall = ? AND roomNumber = ?');
    const washers = statement.all(hall, roomNumber);
    return res.json(washers);
});

/** 
 * //GET route - fetch the number of dryers in a specific dorm and room.
app.get('/api/machines/:hall/:roomNumber', (req, res) => {
    const {hall, roomNumber} = req.params;
    const statement = db.prepare('SELECT dryer FROM machine WHERE hall = ? AND roomNumber = ?');
    const dryers = statement.all(hall, roomNumber);
    return res.json(dryers);
});
*/


//GET route - get all dorm halls that exist in the database
app.get('/api/halls', (req, res) => {
    const halls = db.prepare('SELECT DISTINCT hall FROM machine ORDER BY hall').all();
    res.json(halls);
});

//GET route - to fetch the rooms in a specific dorm hall
app.get('/api/rooms/:hall', (req, res) => {
    const {hall} = req.params;
    const statement = db.prepare('SELECT DISTINCT roomNumber FROM machine WHERE hall = ? ORDER BY roomNumber');
    const rooms  = statement.all(hall);
    res.json(rooms);
});


" --- BROKEN OPERATIONS ---"

//UPDATE a row in the brokens table
app.patch('/api/brokens/:hall/:roomNumber', (req, res) => {
    const {hall, roomNumber} = req.params;
    const {brokenWasher, brokenDryer} = req.body;

    const statement = db.prepare(`
        UPDATE broken 
        SET brokenWasher = COALESCE (?, brokenWasher),
            brokenDryer = COALESCE (?, brokenDryer)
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


//GET route - get the number of broken washers and dryers in a specific dorm and room
app.get('/api/brokens/:hall/:roomNumber', (req, res) => {
    const {hall, roomNumber} = req.params;
    const statement = db.prepare('SELECT brokenWasher, brokenDryer FROM broken WHERE hall = ? AND roomNumber = ?');
    const washers_broken = statement.all(hall, roomNumber);
    return res.json(washers_broken);
});

/**
 //GET route - get the number of broken dryers in a specific dorm and room
app.get('/api/brokens/:hall/:roomNumber', (req, res) => {
    const {hall, roomNumber} = req.params;
    const statement = db.prepare('SELECT brokenDryer FROM broken WHERE hall = ? AND roomNumber = ?');
    const dryers_broken = statement.get(hall, roomNumber);
    return res.json(dryers_broken);
});
 */



"--- USAGE OPERATIONS ----"

//UPDATE a row in the usage table
app.patch('/api/usages/:hall/:roomNumber', (req, res) => {
    const {hall, roomNumber} = req.params;
    const {washerUsed, dryerUsed} = req.body;

    const statement = db.prepare(`
        UPDATE usage
        SET washerUsed = COALESCE (?, washerUsed),
            dryerUsed = COALESCE (?, dryerUsed)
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

    res.json({updated: true, hall, roomNumber});
});

//GET route - get the number of washers and dryers that are in use
app.get('/api/usages/:hall/:roomNumber', (req, res) => {
    const {hall, roomNumber} = req.params;
    const statement = db.prepare('SELECT washerUsed, dryerUsed FROM usage WHERE hall = ? AND roomNumber = ?');
    const washers_in_use = statement.all(hall, roomNumber);
    return res.json(washers_in_use);
});

/**
//GET route - get the number of dryers that are in use 
app.get('/api/usages/:hall/:roomNumber', (req, res) => {
    const {hall, roomNumber} = req.params;
    const statement = db.prepare('SELECT dryerUsed FROM usage WHERE hall = ? AND roomNumber = ?');
    const dryers_in_use = statement.get(hall, roomNumber);
    return res.json(dryers_in_use);
});
 */



" --- USERS OPERATIONS (LOGIN AND SIGN UP) --- "

//POST route - adding a new email and password to the users table (sign up route)
app.post('/api/signups', async (req, res) => {
    const{name, email, password} = req.body;
    
    //check for if the email is a pugetsound.edu email
    if (!email.endsWith("@pugetsound.edu")){
        return res.status(400).json({error: "Please use a valid pugetsound.edu email to sign up"});
    }

    try{
        const hash = await bcrypt.hash(password, 10);
        const statement = db.prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)");
        const signup_info = statement.run(name, email, hash);

        res.status(201).json({id: signup_info.lastInsertRowid, name, email})
    } catch(err){
        res.status(400).json({error: "Email already registered. Login instead."});
    }
});

//POST route - comparing the logged in details to the one in the user table
app.post('/api/logins', async (req, res) => {
    const {email, password} = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (!user){
        res.status(401).json({error: "Account not found. Please sign up instead."});
    }

    const comparePassword = await bcrypt.compare(password, user.password_hash);
    if (!comparePassword){
        res.status(401).json({error: "Invalid email or password"});
    }

    res.status(201).json({loggedIn: true, userId: user.id, name: user.name, email: user.email});
})

app.listen(3000, () => {
    console.log('Server running on the http://localhost:3000');
});









