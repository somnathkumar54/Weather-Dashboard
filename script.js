const locationContent = document.querySelector(".location-input");
const btn = document.querySelector(".search-button");
const scrn1 = document.querySelector(".weather-info");
const scrn2 = document.querySelector(".additional-details")

btn.addEventListener("click", async (event) => {
    let city = locationDetails(locationContent.value);

    if (city) {
        const coordinates = await getCoord(city);

        if (coordinates) {
            const result = await getWeather(coordinates.lat, coordinates.long);

            if (result) {
                let resultValue = result.current.temperature_2m;
                let humidityValue = result.current.relative_humidity_2m;
                let windSpeed = result.current.wind_speed_10m;
                scrn1.textContent = `${resultValue} °C in ${locationContent.value}.`;
                scrn2.textContent = `Humidity: ${humidityValue}% \nWind Speed: ${windSpeed}.`
            }
        }
    }
});

function locationDetails(str){
    if(str.trim()===""){
            alert("space cannot be empty")
            return;
    }
    else{
        return str.trim();
    }
}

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

async function getWeather(data1,data2){
    try{
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${data1}&longitude=${data2}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code`);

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