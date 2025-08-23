const appid = "9ee7d64cc11271d24b9a4e6cc43e1f45";
const reqURL = "https://api.openweathermap.org/data/2.5/weather";
const weathers = {
  myData: {},
  cityData: [
    {
      name: "서울",
      lat: 37.566535,
      lon: 126.977969,
      weather: {},
      clsNm: "",
    },
    { name: "부산", lat: 35.179554, lon: 129.075642, weather: {}, clsNm: "" },
    { name: "제주", lat: 33.489011, lon: 126.498302, weather: {}, clsNm: "" },
    { name: "원주", lat: 37.342219, lon: 127.919135, weather: {}, clsNm: "" },
    { name: "대구", lat: 35.871435, lon: 128.601445, weather: {}, clsNm: "" },
    { name: "세종", lat: 36.480132, lon: 127.289021, weather: {}, clsNm: "" },
    { name: "광주", lat: 35.159545, lon: 126.852601, weather: {}, clsNm: "" },
    {
      name: "독도",
      lat: 37.241411,
      lon: 131.870155,
      weather: {},
      clsNm: "",
    },
    {
      name: "속초",
      lat: 38.204543,
      lon: 128.591835,
      weather: {},
      clsNm: "",
    },
  ],
};
function getIcon(code, size = false) {
  return code
    ? `https://openweathermap.org/img/wn/${code}${size ? "@2x" : ""}.png`
    : "-";
}
let defaultLat = 37.566535;
let defaultLon = 126.9779692;
function getCoords() {
  return new Promise((resolve) => {
    window.navigator.geolocation.getCurrentPosition(
      (res) => {
        resolve({
          lat: res?.coords?.latitude ?? defaultLat,
          lon: res?.coords?.longitude ?? defaultLon,
        });
      },
      (err) => {
        console.error(err);
        resolve({ lat: defaultLat, lon: defaultLon });
      }
    );
  });
}
async function getWeather(lat, lon) {
  const params = { lat, lon, appid, units: "metric" };
  const { data } = await axios.get(reqURL, { params });
  return data;
}
function getOverLay(icon, temp) {
  icon = getIcon(icon);
  // console.log(icon);
  // const icon = getIcon(icon);
  return `<div class="wraper-map-overlay" >
      <div class="wraper-inner">
        <div class="wrap-icon"><img src="${icon}" alt="" /></div>
        <div class="wrap-temp">${temp}</div>
      </div>
    </div>`;
}
async function initMap() {
  const container = document.getElementById("map"); //지도를 담을 영역의 DOM 레퍼런스
  const oberlay = document.getElementById("wraper-map-overlay"); //지도를 담을 영역의 DOM 레퍼런스
  const options = {
    //지도를 생성할 때 필요한 기본 옵션
    center: new kakao.maps.LatLng(35.8714354, 127.871445), //지도의 중심좌표.
    level: 13, //지도의 레벨(확대, 축소 정도)
    draggable: false,
    scrollwheel: false,
    disableDoubleClick: true,
    disableDoubleClickZoom: true,
  };
  const map = new kakao.maps.Map(container, options); //지도 생성 및 객체 리턴
  const pms = weathers.cityData.map((weather) =>
    getWeather(weather.lat, weather.lon)
  );
  const weatherValues = await Promise.all(pms);
  weathers.cityData.forEach((city, index) => {
    city.weather = weatherValues[index];
    // console.log({ lat: value.coords.lat, lon: value.coords.lon });
  });
  weathers.cityData.forEach((city) => {
    console.log(city);
    const temp = city.weather.main.temp;
    const icon = city.weather.weather[0].icon;

    const position = new kakao.maps.LatLng(city.lat, city.lon);
    const marker = new kakao.maps.Marker({ position });
    const customOverlay = new kakao.maps.CustomOverlay({
      position: position,
      content: getOverLay(icon, temp),
      xAnchor: 0.3,
      yAnchor: 0.91,
    });

    // 커스텀 오버레이를 지도에 표시합니다
    marker.setMap(map);
    customOverlay.setMap(map);
  });
}
async function initInfo() {
  const { lat, lon } = await getCoords();
  weathers.myData = await getWeather(lat, lon);
  renderInfo();
}
function renderInfo() {
  // console.log(weathers.myData);
  const { temp, feels_like, temp_max, temp_min, humidity } =
    weathers.myData?.main || {};
  const { description, icon } = weathers.myData?.weather?.[0] || {};
  const info = document.querySelector(".wraper-info");
  info.querySelector(".main-temp").innerText = temp;
  info.querySelector(".feels-temp").innerText = feels_like;
  info.querySelector(".max-temp").innerText = temp_max;
  info.querySelector(".min-temp").innerText = temp_min;
  info.querySelector(".humidity").innerText = humidity;
  info.querySelector(".description").innerText = description;
  info.querySelector(".weather-icon").src = getIcon(icon, 2);
}
async function init() {
  await initInfo();
  await initMap();
}
window.addEventListener("load", init);
