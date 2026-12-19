const locationContent = document.querySelector(".location-input");
const btn = document.querySelector(".search-button");
const unitButton = document.querySelector(".toggle-unit");

//Temperature detail
const scrnI = document.querySelector(".weather-heading");
const time = document.querySelector(".time");
const scrnII = document.querySelector(".city-name ");
const stateAndCountry = document.querySelector(".state-country");
const scrnIII = document.querySelector(".temperature");
const icon = document.querySelector(".icon");
const celsius = document.querySelector(".celsius");


//Temperature graph
const weatherGraph = document.getElementById("weatherChart");
const ctx = weatherGraph.getContext("2d");


//Heading
const textVal = document.querySelector(".text");
const quote = document.querySelector(".text2");

let weatherChartInstance;
let currentUnit = "C";
let lastWeatherResult;
let lastCoordinates;

//Temperature highlights
const glance = document.querySelector(".glance-tag");
const highlight = document.querySelector(".highlight-tag");


// Apparent temperature
const apparentLabel = document.querySelector(".apparent-label");
const apparentValue = document.querySelector(".apparent-value");
const apparentDescription = document.querySelector(".apparent-description");

// Humidity
const humidityLabel = document.querySelector(".humidity-label");
const humidityValue = document.querySelector(".humidity-value");
const humidityDescription = document.querySelector(".humidity-description");

// Wind
const windLabel = document.querySelector(".wind-label");
const windValue = document.querySelector(".wind-value");
const windDescription = document.querySelector(".wind-description");

// Cloud cover
const cloudLabel = document.querySelector(".cloud-label");
const cloudValue = document.querySelector(".cloud-value");
const cloudDescription = document.querySelector(".cloud-description");

//actions to happen after loading finishes!

window.onload = async() => {
    let IPResult = await getIP();

    if(!IPResult) return;

    const wResult = await getWeather(IPResult.latitude, IPResult.longitude); 

    if(wResult){
        const coordinates = {
            cityName: IPResult.city,
            state: IPResult.region,
            country: IPResult.country_name
        };

        lastWeatherResult = wResult;
        lastCoordinates = coordinates;

        displayWeather(wResult, coordinates);
    }
}

// Event listener for actions to occur after pressing search!

btn.addEventListener("click", async (event) => {

    getWeatherResult()

});

unitButton.addEventListener("click", () => {
    currentUnit = currentUnit === "C" ? "F" : "C";

    if (lastWeatherResult) {
        displayWeather(lastWeatherResult, lastCoordinates);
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
        let state = data.results[0].admin1;
        let country = data.results[0].country;
        let cityName = data.results[0].name;
        console.log(data);
        return{lat,long,state,country,cityName};
    }

    catch(error){
        console.log("error:",error);
    }
    
}

//async function using lat and long and fetching the weather for the searched location!

async function getWeather(data1,data2){
    try{
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${data1}&longitude=${data2}&current=temperature_2m,relative_humidity_2m,apparent_temperature,cloud_cover,is_day,wind_speed_10m,weather_code&hourly=temperature_2m&timezone=auto`);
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

//Temperature unit conversion

function convertTemperature(temperature, unit) {
    if (unit === "F") {
        return (temperature * 1.8) + 32;
    } else {
        return temperature;
    }
}

//function to show the icons based on the weather type using weather code!

function weatherIcon(num, isDay) {

    const icon = document.createElement("i");
    
    if (num === 0 && isDay === 1) {
        icon.className = "fa-solid fa-sun";
    }

    else if (num === 0 && isDay === 0) {
        icon.className = "fa-solid fa-moon";
    }

    else if (num >= 1 && num <= 3 && isDay === 1) {
        icon.className= "fa-solid fa-cloud-sun";
        
    }

    else if (num >= 1 && num <= 3 && isDay === 0) {
        icon.className= "fa-solid fa-cloud-moon";
        
    }

    else if (num === 45 || num === 48) {
        icon.className= "fa-solid fa-smog";
        
    }
    else if (num >= 51 && num <= 67) {
        icon.className= "fa-solid fa-cloud-rain";
        
    }
    else if ((num >= 71 && num <= 77) || num === 85 || num === 86) {
        icon.className= "fa-solid fa-snowflake";
        
    }
    else if (num >= 80 && num <= 82) {
       icon.className= "fa-solid fa-cloud-showers-heavy";
        
    }
    else if (num >= 95 && num <= 99) {
        icon.className=  "fa-solid fa-cloud-bolt";
        
    }

    else {
    icon.className = "fa-solid fa-cloud";
    }

    return icon;
}

//function that checks the day's weather  condn and quotes it.

function weatherQuote(num) {

    if (num === 0) {
        return "Clear skies. Enjoy the peaceful weather!";
    }
    else if (num === 1) {
        return "Mostly clear conditions. A pleasant atmosphere!";
    }
    else if (num === 2) {
        return "A mix of clouds and clear skies.";
    }
    else if (num === 3) {
        return "Overcast skies. A cloudy atmosphere today.";
    }
    else if (num === 45 || num === 48) {
        return "Foggy conditions. Visibility may be reduced.";
    }
    else if (num >= 51 && num <= 57) {
        return "Drizzly weather. You might need an umbrella.";
    }
    else if (num >= 61 && num <= 67) {
        return "Rainy conditions. Stay prepared!";
    }
    else if (num >= 71 && num <= 77) {
        return "Snowfall expected. Stay warm!";
    }
    else if (num >= 80 && num <= 82) {
        return "Rain showers. Keep an umbrella handy.";
    }
    else if (num === 85 || num === 86) {
        return "Snow showers. Bundle up!";
    }
    else if (num >= 95 && num <= 99) {
        return "Thunderstorm conditions. Stay indoors if possible.";
    }
    else {
        return "Weather information unavailable.";
    }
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

    const displayedTemperature = filteredTemperature.map(temp =>
        convertTemperature(temp, currentUnit)
        );

        if (weatherChartInstance) {
        weatherChartInstance.destroy();
        }
        const labels = filteredTime.map(t => t.slice(11, 16));
        weatherChartInstance = new Chart(ctx, {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: `Temperature (°${currentUnit})`,
                data: displayedTemperature,
                backgroundColor: "rgba(146, 168, 176, 0.5)",
                borderColor: "#92A8B0",
                fill:true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
            x: {
                ticks: {
                    color: "black"
                }
            },
            y: {
                ticks: {
                    color: "black"
                }
            }
        },
        plugins: {
            legend: {
                labels: {
                    color: "black"
                }
            }
        }
    }
});
}

//function responsible for storing the data.

async function getWeatherResult(){
    const city = locationDetails(locationContent.value);
    if(city){
        const coordinates = await getCoord(city);
        
        if(coordinates){
           const result = await getWeather(coordinates.lat, coordinates.long);


            if (result) {
                lastWeatherResult = result;
                lastCoordinates = coordinates;

                displayWeather(result, coordinates);
            }
        }
    }
}


//function responsible for visual display.

function displayWeather(result, coordinates) {
    updateWeatherChart(result);
    

    const resultValue = result.current.temperature_2m;
    const convertedTemp = convertTemperature(resultValue, currentUnit);
    const humidityData = result.current.relative_humidity_2m;
    const windSpeed = result.current.wind_speed_10m;
    const apparentTemp = result.current.apparent_temperature;
    const timeValue = result.current.time.slice(11,16);
    const [hours, minutes] = timeValue.split(":").map(Number);

    textVal.textContent = "WEATHER DASHBOARD";
    quote.textContent = weatherQuote(result.current.weather_code);
    
    if (hours>=12){
        time.textContent = `${timeValue} PM`;
        console.log (timeValue);
    }
    else{
        time.textContent = `${timeValue} AM`;
        console.log(typeof timeValue);
    }
    
    scrnIII.textContent = convertedTemp.toFixed(1);
    celsius.textContent = `°${currentUnit}`;    stateAndCountry.textContent = `${coordinates.state}, ${coordinates.country}`;
    scrnII.textContent = coordinates.cityName;
    scrnI.textContent = "WEATHER OVERVIEW";
    icon.replaceChildren(
    weatherIcon(result.current.weather_code,result.current.is_day)
    );
    

    glance.textContent = "At a glance";
    highlight.textContent = "Today's Highlights";

    apparentLabel.textContent = "Feels Like";

    const convertedApparentTemp = convertTemperature(apparentTemp, currentUnit);
    apparentValue.textContent = `${convertedApparentTemp.toFixed(1)}°${currentUnit}`;    

    apparentDescription.textContent = "Apparent Temperature"

    humidityLabel.textContent = "Humidity";
    humidityValue.textContent = `${humidityData}%`;
    humidityDescription.textContent = "Relative Humidity";

    windLabel.textContent = "Wind Speed";
    windValue.textContent = `${windSpeed} km/h`;
    windDescription.textContent = "Kilometres per hour"

    cloudLabel.textContent = "Cloud Cover";
    cloudValue.textContent = `${result.current.cloud_cover}%`;
    cloudDescription.textContent = "Sky Coverage"


}
