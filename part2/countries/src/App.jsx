import { useState, useEffect } from 'react'
import axios from 'axios'

const getWeatherIcon = (code) => {
  if (code === 0) return 'https://openweathermap.org/img/wn/01d@2x.png'
  if (code <= 3) return 'https://openweathermap.org/img/wn/02d@2x.png'
  if (code <= 48) return 'https://openweathermap.org/img/wn/50d@2x.png'
  if (code <= 67) return 'https://openweathermap.org/img/wn/10d@2x.png'
  if (code <= 77) return 'https://openweathermap.org/img/wn/13d@2x.png'
  if (code <= 82) return 'https://openweathermap.org/img/wn/09d@2x.png'
  return 'https://openweathermap.org/img/wn/11d@2x.png'
}

const CountryDetails = ({ country }) => {
  const [weather, setWeather] = useState(null)
  const languages = country.languages ? Object.values(country.languages) : []
  const capital = country.capital?.[0]
  const latlng = country.capitalInfo?.latlng || country.latlng

  useEffect(() => {
    if (!latlng || latlng.length < 2) return

    const [lat, lon] = latlng
    axios
      .get(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,wind_speed_10m,weather_code&wind_speed_unit=ms`
      )
      .then(response => {
        setWeather(response.data.current)
      })
      .catch(error => {
        console.error('Error fetching weather:', error)
      })
  }, [country.cca3])

  return (
    <div>
      <h1>{country.name.common}</h1>
      <div>capital {capital}</div>
      <div>area {country.area}</div>

      <h3>languages:</h3>
      <ul>
        {languages.map(lang => (
          <li key={lang}>{lang}</li>
        ))}
      </ul>

      <img
        src={country.flags.png}
        alt={`Flag of ${country.name.common}`}
        width="150"
      />

      {capital && weather && (
        <div>
          <h2>Weather in {capital}</h2>
          <div>Temperature {weather.temperature_2m} Celsius</div>
          <img
            src={getWeatherIcon(weather.weather_code)}
            alt="Weather icon"
          />
          <div>Wind {weather.wind_speed_10m} m/s</div>
        </div>
      )}
    </div>
  )
}

const App = () => {
  const [countries, setCountries] = useState([])
  const [search, setSearch] = useState('')
  const [selectedCountry, setSelectedCountry] = useState(null)

  useEffect(() => {
    axios
      .get('https://studies.cs.helsinki.fi/restcountries/api/all')
      .then(response => {
        setCountries(response.data)
      })
  }, [])

  const handleSearchChange = (event) => {
    setSearch(event.target.value)
    setSelectedCountry(null)
  }

  const filteredCountries = search === ''
    ? []
    : countries.filter(country =>
        country.name.common.toLowerCase().includes(search.toLowerCase())
      )

  const countryToShow = selectedCountry
    ? selectedCountry
    : filteredCountries.length === 1
      ? filteredCountries[0]
      : null

  return (
    <div>
      <div>
        find countries <input value={search} onChange={handleSearchChange} />
      </div>

      {countryToShow ? (
        <CountryDetails country={countryToShow} />
      ) : (
        <>
          {filteredCountries.length > 10 && (
            <div>Too many matches, specify another filter</div>
          )}

          {filteredCountries.length > 1 && filteredCountries.length <= 10 && (
            <div>
              {filteredCountries.map(country => (
                <div key={country.cca3}>
                  {country.name.common}{' '}
                  <button onClick={() => setSelectedCountry(country)}>
                    Show
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default App
