const locationContent = document.querySelector(".location-input");
const btn = document.querySelector(".search-button");
const scrn1 = document.querySelector(".weather-info");
const scrn2 = document.querySelector(".additional-details");
const weatherGraph = document.getElementById("weatherChart");
const ctx = weatherGraph.getContext("2d");
let weatherChartInstance;

//actions to happen after loading finishes!

window.onload = async() => {
    let IPResult = await getIP();
    let IPLat = IPResult.latitude;
    let IPLong = IPResult.longitude;
    const wResult = await getWeather(IPLat, IPLong);

    if (wResult) {
        updateWeatherChart(wResult);

        const weatherResult = wResult.current.temperature_2m;
        const humidityResult = wResult.current.relative_humidity_2m;
        const windSpeedResult = wResult.current.wind_speed_10m;

        scrn1.textContent = `\n\nCurrently\n\n ${weatherResult} °C \n\nin ${IPResult.city}.`;
        scrn2.textContent = `Humidity: ${humidityResult}% \t\t\t\tWind Speed: ${windSpeedResult} km/h.`;
        scrn1.prepend(weatherIcon(wResult.current.weather_code));
    }
}

// Event listener for actions to occur after pressing search!

btn.addEventListener("click", async (event) => {
    let city = locationDetails(locationContent.value);

    if (city) {
        const coordinates = await getCoord(city);

        if (coordinates) {
            const result = await getWeather(coordinates.lat, coordinates.long);
            

            if (result) {
                updateWeatherChart(result);
                let resultValue = result.current.temperature_2m;
                let humidityValue = result.current.relative_humidity_2m;
                let windSpeed = result.current.wind_speed_10m;
                
                scrn1.textContent = `\n\nCurrently\n\n ${resultValue} °C \n\nin ${locationContent.value}.`;
                scrn2.textContent = `Humidity: ${humidityValue}% \t\t\t\tWind Speed: ${windSpeed} km/h.`
                scrn1.prepend(weatherIcon(result.current.weather_code));
            }
        }
    }
});

//function to check empty spaces and trim unwanted spaces!

function locationDetails(str){
    if(str.trim()===""){
            alert("space cannot be empty")
            return;
    }
    else{
        return str.trim();
    }
}

//async function to fetch the api and return lat and long!

async function getCoord(city){
    try{
        const coord = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}`);

        if(!coord.ok){
            throw new Error("Something went wrong!");
        }

        const data = await coord.json();
        if(!data.results || data.results.length===0){
            throw new Error("City not found!");
        }
        let lat = data.results[0].latitude;
        let long = data.results[0].longitude;
        console.log(lat,long);
        return{lat,long};
    }

    catch(error){
        console.log("error:",error);
    }
    
}

//async function using lat and long and fetching the weather for the searched location!

async function getWeather(data1,data2){
    try{
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${data1}&longitude=${data2}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&hourly=temperature_2m&timezone=auto`);
        if(!response.ok){
            throw new Error("Something went wrong!");
        }

        const data = await response.json();
        console.log(data);
        return data;
    }

    catch(error){
        console.log("error:",error);
    }
}

// async function fetching IP[approximate] of the user!

async function getIP(){
    try{
        const response = await fetch("https://ipapi.co/json/");

        if(!response.ok){
            throw new Error("Something went wrong!");
        }

        const data = await response.json();
        return data;
    }
    catch(error){
        console.log("error:",error);
    }
}

//function to show the icons based on the weather type using weather code!

function weatherIcon(num) {
    
    const icon = document.createElement("i");

    if (num === 0) {
        icon.className = "weather-icon fa-regular fa-sun";
        icon.style.color = "#003e5c";
    }
    else if (num >= 1 && num <= 3) {
        icon.className = "weather-icon fa-solid fa-cloud-sun";
        icon.style.color = "#003e5c";
    }
    else if (num === 45 || num === 48) {
        icon.className = "weather-icon fa-solid fa-smog";
        icon.style.color = "#003e5c";
    }
    else if (num >= 51 && num <= 67) {
        icon.className = "weather-icon fa-solid fa-cloud-rain";
        icon.style.color = "#003e5c";
    }
    else if ((num >= 71 && num <= 77) || num === 85 || num === 86) {
        icon.className = "weather-icon fa-solid fa-snowflake";
        icon.style.color = "#003e5c";
    }
    else if (num >= 80 && num <= 82) {
        icon.className = "weather-icon fa-solid fa-cloud-showers-heavy";
        icon.style.color = "#003e5c";
    }
    else if (num >= 95 && num <= 99) {
        icon.className = "weather-icon fa-solid fa-cloud-bolt";
        icon.style.color = "#003e5c";
    }
    return icon;
}

//function responsible for showing hourly temp graph for the day!
//chart js used!

function updateWeatherChart(result){
    const time = result.hourly.time;
    const temperature = result.hourly.temperature_2m;
    const filteredTime = [];
    const filteredTemperature = [];
    const today = result.current.time.slice(0, 10);
    for(let i = 0; i<time.length;i++){
        const hour = Number(time[i].slice(11, 13));
        if (time[i].slice(0, 10) === today && hour >= 5 && hour <= 23) {
        filteredTime.push(time[i]);
        filteredTemperature.push(temperature[i]);
    }

    }
        if (weatherChartInstance) {
        weatherChartInstance.destroy();
        }
        const labels = filteredTime.map(t => t.slice(11, 16));
        weatherChartInstance = new Chart(ctx, {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: "Temperature (°C)",
                data: filteredTemperature
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}