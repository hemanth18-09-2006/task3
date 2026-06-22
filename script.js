const apiKey = "YOUR_API_KEY";

let map;
let tempChart;
let humidityChart;
let windChart;

function updateClock() {
  const now = new Date();

  document.getElementById("date")
    .innerHTML = now.toLocaleDateString();

  document.getElementById("time")
    .innerHTML = now.toLocaleTimeString();
}

setInterval(updateClock,1000);

async function getWeather() {

  const city =
  document.getElementById("cityInput").value;

  if(city==="") return;

  try{

    const weather =
    await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
    );

    const data = await weather.json();

    if (!weather.ok) {
      throw new Error(data.message);
    }

    const lat = data.coord.lat;
    const lon = data.coord.lon;

    const forecast =
    await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`
    );

    const forecastData =
    await forecast.json();

    const air =
    await fetch(
      `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`
    );

    const airData =
    await air.json();

    displayData(data,airData);
  

    drawCharts(forecastData);

    showMap(lat,lon);

  }
  catch(error){
    console.log(error);
    alert(error.message);
  }
}

function displayData(data,air){

  city.innerHTML =
  `${data.name}, ${data.sys.country}`;

  temp.innerHTML =
  Math.round(data.main.temp)+"°C";

  desc.innerHTML =
  data.weather[0].description;

  humidity.innerHTML =
  data.main.humidity+"%";

  wind.innerHTML =
  data.wind.speed+" km/h";

  pressure.innerHTML =
  data.main.pressure+" mb";

  visibility.innerHTML =
  (data.visibility/1000).toFixed(1)+" km";

  sunrise.innerHTML =
  new Date(
    data.sys.sunrise*1000
  ).toLocaleTimeString();

  sunset.innerHTML =
  new Date(
    data.sys.sunset*1000
  ).toLocaleTimeString();

  const aqi = air.list[0].main.aqi;

if (aqi === 1) {
  document.getElementById("aqi").innerHTML =
    "🟢 Good";

  document.getElementById("aqiMessage").innerHTML =
    "Air quality is satisfactory.";
}
else if (aqi === 2) {
  document.getElementById("aqi").innerHTML =
    "🟡 Moderate";

  document.getElementById("aqiMessage").innerHTML =
    "Air quality is acceptable.";
}
else if (aqi === 3) {
  document.getElementById("aqi").innerHTML =
    "🟠 Unhealthy";

  document.getElementById("aqiMessage").innerHTML =
    "Sensitive groups should limit outdoor activities.";
}
else if (aqi === 4) {
  document.getElementById("aqi").innerHTML =
    "🔴 Very Unhealthy";

  document.getElementById("aqiMessage").innerHTML =
    "Everyone should reduce outdoor exposure.";
}
else {
  document.getElementById("aqi").innerHTML =
    "🟣 Hazardous";

  document.getElementById("aqiMessage").innerHTML =
    "Avoid outdoor activities and stay indoors.";
}
}

function drawCharts(data){

  const labels=[];
  const temps=[];
  const hum=[];
  const ws=[];

  data.list.slice(0,8).forEach(item => {

  const date = new Date(item.dt_txt);

  labels.push(
    date.toLocaleTimeString([], {
      hour: "numeric",
      hour12: true
    })
  );

  temps.push(item.main.temp);
  hum.push(item.main.humidity);
  ws.push(item.wind.speed);
});

  if(tempChart) tempChart.destroy();
  if(humidityChart) humidityChart.destroy();
  if(windChart) windChart.destroy();

  tempChart = new Chart(
  document.getElementById("tempChart"),
  {
    type: "line",
    data: {
      labels: labels,
      datasets: [{
        label: "Temperature (°C)",
        data: temps,
        borderColor: "#ff6384",
        backgroundColor: "rgba(255,99,132,0.2)",
        fill: true,
        tension: 0.4
      }]
    }
  }
);
  humidityChart = new Chart(
  document.getElementById("humidityChart"),
  {
    type: "line",
    data: {
      labels: labels,
      datasets: [{
        label: "Humidity (%)",
        data: hum,
        borderColor: "#36a2eb",
        backgroundColor: "rgba(54,162,235,0.2)",
        fill: true,
        tension: 0.4
      }]
    }
  }
);

  windChart = new Chart(
  document.getElementById("windChart"),
  {
    type: "line",
    data: {
      labels: labels,
      datasets: [{
        label: "Wind Speed (km/h)",
        data: ws,
        borderColor: "#4bc0c0",
        backgroundColor: "rgba(75,192,192,0.2)",
        fill: true,
        tension: 0.4
      }]
    }
  }
);

}

function showMap(lat,lon){

  if(map){
    map.remove();
  }

  map =
  L.map('map')
  .setView([lat,lon],10);

  L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
  ).addTo(map);

  L.marker([lat,lon]).addTo(map);
}

function changeBackground(weather){

  const body=document.body;

  switch(weather){

    case "Clear":
      body.style.backgroundImage =
      "url(images/sunny.jpg)";
      break;

    case "Clouds":
      body.style.backgroundImage =
      "url(images/cloudy.jpg)";
      break;

    case "Rain":
      body.style.backgroundImage =
      "url(images/rain.jpg)";
      break;

    case "Snow":
      body.style.backgroundImage =
      "url(images/snow.jpg)";
      break;

    default:
      body.style.backgroundImage =
      "url(images/default.jpg)";
  }
}
