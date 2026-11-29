
async function concertAPI_get() {
    const response = await fetch(`https://app.ticketmaster.com/discovery/v2/events.json?apikey=${import.meta.env.VITE_apikey}`);

    const data = await response.json();
    return data
}

concertAPI_get()