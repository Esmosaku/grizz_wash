const hallSelect = document.getElementById('select-hall');
const roomSelect = document.getElementById('select-room');
const laundryResults = document.getElementById('results');
const submitBtn = document.getElementById('availability-button');

const ticketType = document.getElementById('ticket-type');
const ticketHall = document.getElementById('ticket-hall');
const ticketRoom = document.getElementById('ticket-room');
const ticketMachine = document.getElementById('ticket-machine');
const submitTicket = document.getElementById('submit-ticket');
const ticketResult = document.getElementById('ticket-results');

/**
 * Loads the hall drop down by fetching the list of halls.
 */
async function loadHalls(){
    const res = await fetch ('/api/halls');
    const halls = await res.json();

    halls.forEach((element) => {
        const option = document.createElement('option');
        option.value = element.hall;
        option.textContent = element.hall;
        hallSelect.appendChild(option);
    });
}

/**
 * load the room numbers drop down for that specific dorm
 */
hallSelect.addEventListener('change', async() => {
    const selectedHall = hallSelect.value;

    roomSelect.innerHTML = '<option value="">Select Room</option>';
    laundryResults.innerHTML = '';

    if (!selectedHall){
        roomSelect.disabled = true;
        roomSelect.innerHTML = '<option value="">Select Dorm First</option>';
        return;
    }

    const res = await fetch(`/api/rooms/${encodeURIComponent(selectedHall)}`);
    const rooms = await res.json();

    rooms.forEach((element) => {
        const option = document.createElement('option');
        option.value = element.roomNumber;
        option.textContent = element.roomNumber;
        roomSelect.appendChild(option);
    });

    roomSelect.disabled = false;
});

/**
 * lists the data of the machines in the hall and roomNumber selected.
 */
submitBtn.addEventListener('click', async (e) => {
    e.preventDefault();

    const selectedHall = hallSelect.value;
    const selectedRoom = roomSelect.value;

    if(!selectedRoom){
        laundryResults.innerHTML = '';
        return;
    }

    const res = await fetch (`/api/machines/${encodeURIComponent(selectedHall)}/${encodeURIComponent(selectedRoom)}`);
    const laundryInfo = await res.json();

    const res_2 = await fetch (`/api/brokens/${encodeURIComponent(selectedHall)}/${encodeURIComponent(selectedRoom)}`)
    const brokenInfo = await res_2.json();

    const res_3 = await fetch (`/api/usages/${encodeURIComponent(selectedHall)}/${encodeURIComponent(selectedRoom)}`)
    const usageInfo = await res_3.json();

    laundryResults.innerHTML = '';

    laundryInfo.forEach((element, index) => {

        const broken = brokenInfo[index] || {};
        const usage = usageInfo[index] || {};

        const availableWashers = (element.washer ?? 0) - (broken.brokenWasher ?? 0) - (usage.washerUsed ?? 0);
        const availableDryers = (element.dryer ?? 0) - (broken.brokenDryer ?? 0) - (usage.dryerUsed ?? 0);

        const card = document.createElement('div');
        card.className = 'machine-card';
        card.innerHTML = `<strong> Number of Washers available:${availableWashers} </strong> 
        <br>
         <strong> Number of Dryers available: ${availableDryers} </strong>
         <br>
         <strong>Number of broken machines: </strong> <br> ${broken.brokenWasher} Broken Washers <br> ${broken.brokenDryer} Broken Dryers
         <br>
         <strong>Number of machines in use: </strong> <br> ${usage.washerUsed} Washers In Use <br> ${usage.dryerUsed} Dryers In Use
         
         `;
        laundryResults.appendChild(card);
    });
});

/**
 * Loads the room number drop down for the submit ticket form
 */
ticketHall.addEventListener('change', async() => {
    const selectedHall = ticketHall.value;

    ticketRoom.innerHTML = '<option value="">Select Room Number</option>';

    if(!selectedHall){
        ticketRoom.disabled = true;
        ticketRoom.innerHTML = '<option value="">Select Dorm First</option>';
        return;
    }

    const res = await fetch(`/api/rooms/${encodeURIComponent(selectedHall)}`);
    const rooms = await res.json();

    rooms.forEach((element) => {
        const option = document.createElement('option');
        option.value = element.roomNumber;
        option.textContent = element.roomNumber;
        ticketRoom.appendChild(option);
    });

    ticketRoom.disabled = false;
});

/**
 * Makes the ticket edits based on the details of the ticket.
 */
submitTicket.addEventListener('click', async (e) => {
    e.preventDefault();

    const selectedType = ticketType.value;
    const selectedHall = ticketHall.value;
    const selectedRoom = ticketRoom.value;
    const selectedMachine = ticketMachine.value;

    const res_brokenstatus = await fetch (`/api/brokens/${encodeURIComponent(selectedHall)}/${encodeURIComponent(selectedRoom)}`);
    const brokenInfo = await res_brokenstatus.json();

    let broken_washerChange = brokenInfo[0].brokenWasher;
    let broken_dryerChange = brokenInfo[0].brokenDryer;

    const res_usagestatus = await fetch (`/api/usages/${encodeURIComponent(selectedHall)}/${encodeURIComponent(selectedRoom)}`);
    const usageInfo = await res_usagestatus.json();

    let usage_washerChange = usageInfo[0].washerUsed;
    let usage_dryerChange = usageInfo[0].dryerUsed;


    if (selectedType == "broken" && selectedMachine == "washer"){
        broken_washerChange += 1;
    }
    else if(selectedType == "fixed" && selectedMachine == "washer"){
        broken_washerChange = Math.max(0, broken_washerChange - 1);
    }
    else if(selectedType== "broken" && selectedMachine == "dryer"){
        broken_dryerChange += 1;
    }
    else if(selectedType == "fixed" && selectedMachine == "dryer"){
        broken_dryerChange = Math.max(0, broken_dryerChange - 1);
    }
    else if(selectedType == "in_use" && selectedMachine == "washer"){
        usage_washerChange += 1;
    }
    else if (selectedType == "done_use" && selectedMachine == "washer"){
        usage_washerChange = Math.max(0, usage_washerChange - 1);
    }
    else if(selectedType == "in_use" && selectedMachine == "dryer"){
        usage_dryerChange += 1;
    }
    else if (selectedType == "done_use" && selectedMachine == "dryer"){
        usage_dryerChange = Math.max(0, usage_dryerChange - 1);
    }

    if (selectedType == "broken" || selectedType == "fixed"){
        const res = await fetch (`/api/brokens/${encodeURIComponent(selectedHall)}/${encodeURIComponent(selectedRoom)}`, {
            method: "PATCH",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({brokenWasher: broken_washerChange, brokenDryer: broken_dryerChange})
        });

        if (res.ok){
            ticketResult.innerHTML = "<p>Broken Ticket Submitted Successfully</p>";
        } 
    }

    else if (selectedType == "in_use" || selectedType == "done_use"){
        const res_use = await fetch (`/api/usages/${encodeURIComponent(selectedHall)}/${encodeURIComponent(selectedRoom)}`, {
            method: "PATCH",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({washerUsed: usage_washerChange, dryerUsed: usage_dryerChange})
        });

        if (res_use.ok){
            ticketResult.innerHTML = "<p>Usage Ticket Submitted Successfully</p>";
        }
    }
    
});


loadHalls();