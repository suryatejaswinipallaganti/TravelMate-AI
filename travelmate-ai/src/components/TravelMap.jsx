
import { useMemo, useState } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap
} from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Geoapify API key from the root .env file
const GEOAPIFY_API_KEY = import.meta.env.VITE_GEOAPIFY_API_KEY

// Initial map center: India
const INITIAL_CENTER = [20.5937, 78.9629]

// Categories requested from Geoapify
const PLACE_CATEGORIES = [
  'tourism.attraction',
  'catering.restaurant',
  'accommodation.hotel'
]

// Create a custom map marker
const placeIcon = L.divIcon({
  className: 'travel-marker-wrapper',
  html: '<span class="travel-map-marker"></span>',
  iconSize: [26, 26],
  iconAnchor: [13, 13],
  popupAnchor: [0, -12]
})

// Change the map center when a new destination is searched
function ChangeMapView({ center, zoom }) {
  const map = useMap()

  map.setView(center, zoom)

  return null
}

// Convert Geoapify categories into readable names
function getPlaceType(categories = []) {
  if (categories.some(x => x.startsWith('tourism.attraction'))) {
    return 'Attraction'
  }

  if (categories.some(x => x.startsWith('catering.restaurant'))) {
    return 'Restaurant'
  }

  if (categories.some(x => x.startsWith('accommodation.hotel'))) {
    return 'Hotel'
  }

  return 'Place'
}

// Validate external website links
function getSafeWebsite(value) {
  if (!value) return null

  try {
    const url = new URL(
      value.startsWith('http') ? value : `https://${value}`
    )

    if (!['http:', 'https:'].includes(url.protocol)) {
      return null
    }

    return url.href
  } catch {
    return null
  }
}

export default function TravelMap() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [center, setCenter] = useState(INITIAL_CENTER)
  const [zoom, setZoom] = useState(5)
  const [places, setPlaces] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searchedLocation, setSearchedLocation] = useState('')

  // Filter the places displayed below the map
  const filteredPlaces = useMemo(() => {
    if (category === 'All') return places

    return places.filter(place => {
      const categories = place.properties?.categories || []

      if (category === 'Attractions') {
        return categories.some(x =>
          x.startsWith('tourism.attraction')
        )
      }

      if (category === 'Restaurants') {
        return categories.some(x =>
          x.startsWith('catering.restaurant')
        )
      }

      if (category === 'Hotels') {
        return categories.some(x =>
          x.startsWith('accommodation.hotel')
        )
      }

      return true
    })
  }, [places, category])

  // Search for a destination and nearby places
  const searchDestination = async (event) => {
    event.preventDefault()

    if (!query.trim()) {
      setError('Please enter a destination or place.')
      return
    }

    if (!GEOAPIFY_API_KEY) {
      setError(
        'Geoapify API key is missing. Add it to the root .env file.'
      )
      return
    }

    setLoading(true)
    setError('')
    setPlaces([])

    try {
      // 1. Find the destination coordinates
      const geocodeParams = new URLSearchParams({
        text: query.trim(),
        format: 'json',
        limit: '1',
        apiKey: GEOAPIFY_API_KEY
      })

      const geocodeResponse = await fetch(
        `https://api.geoapify.com/v1/geocode/search?${geocodeParams}`
      )

      if (!geocodeResponse.ok) {
        throw new Error('Could not search for this destination.')
      }

      const geocodeData = await geocodeResponse.json()
      const result = geocodeData.results?.[0]

      if (!result) {
        throw new Error(
          'Destination not found. Try another city or location.'
        )
      }

      const latitude = Number(result.lat)
      const longitude = Number(result.lon)

      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        throw new Error('The destination returned invalid coordinates.')
      }

      const newCenter = [latitude, longitude]

      setCenter(newCenter)
      setZoom(13)
      setSearchedLocation(
        result.formatted || query.trim()
      )

      // 2. Search for nearby attractions, restaurants and hotels
      const placesParams = new URLSearchParams({
        categories: PLACE_CATEGORIES.join(','),
        filter: `circle:${longitude},${latitude},5000`,
        limit: '40',
        apiKey: GEOAPIFY_API_KEY
      })

      const placesResponse = await fetch(
        `https://api.geoapify.com/v2/places?${placesParams}`
      )

      if (!placesResponse.ok) {
        throw new Error('Could not load nearby places.')
      }

      const placesData = await placesResponse.json()

      setPlaces(placesData.features || [])
    } catch (err) {
      setError(
        err.message || 'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="travel-map-section">

      {/* Destination search */}
      <form
        className="map-search-form"
        onSubmit={searchDestination}
      >
        <input
          type="text"
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Search a city or destination..."
          aria-label="Search destination"
        />

        <button
          type="submit"
          className="button button-primary"
          disabled={loading}
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {/* Category filters */}
      <div className="map-category-filters">
        {['All', 'Attractions', 'Restaurants', 'Hotels'].map(item => (
          <button
            type="button"
            key={item}
            className={category === item ? 'active' : ''}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Loading message */}
      {loading && (
        <div className="map-status">
          Searching for your destination and nearby places...
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="map-error">
          {error}
        </div>
      )}

      {/* Map */}
      <div className="travel-map-container">
        <MapContainer
          center={INITIAL_CENTER}
          zoom={5}
          scrollWheelZoom={true}
          className="travel-map"
        >
          <ChangeMapView
            center={center}
            zoom={zoom}
          />

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {filteredPlaces.map((place, index) => {
            const properties = place.properties || {}
            const coordinates = place.geometry?.coordinates

            if (
              !coordinates ||
              !Number.isFinite(Number(coordinates[0])) ||
              !Number.isFinite(Number(coordinates[1]))
            ) {
              return null
            }

            const longitude = Number(coordinates[0])
            const latitude = Number(coordinates[1])

            const name =
              properties.name ||
              properties.address_line1 ||
              'Unnamed place'

            const address =
              properties.formatted ||
              properties.address_line2 ||
              ''

            const type = getPlaceType(
              properties.categories || []
            )

            const website = getSafeWebsite(
              properties.website ||
              properties.datasource?.raw?.website
            )

            return (
              <Marker
                key={properties.place_id || place.id || index}
                position={[latitude, longitude]}
                icon={placeIcon}
              >
                <Popup>
                  <div className="map-popup">
                    <strong>{name}</strong>
                    <span>{type}</span>

                    {address && <p>{address}</p>}

                    {website && (
                      <a
                        href={website}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Visit website
                      </a>
                    )}
                  </div>
                </Popup>
              </Marker>
            )
          })}
        </MapContainer>
      </div>

      {/* Search results */}
      <div className="map-results-section">
        <div className="map-results-heading">
          <div>
            <span className="section-kicker">
              DISCOVER NEARBY
            </span>

            <h3>
              {searchedLocation || 'Explore places'}
            </h3>
          </div>

          <span>
            {filteredPlaces.length} places
          </span>
        </div>

        {filteredPlaces.length > 0 ? (
          <div className="map-results-grid">
            {filteredPlaces.map((place, index) => {
              const properties = place.properties || {}

              const name =
                properties.name ||
                properties.address_line1 ||
                'Unnamed place'

              const type = getPlaceType(
                properties.categories || []
              )

              return (
                <article
                  className="map-result-card"
                  key={properties.place_id || place.id || index}
                >
                  <span>{type}</span>
                  <h4>{name}</h4>

                  <p>
                    {properties.formatted ||
                      properties.address_line2 ||
                      'Address not available'}
                  </p>
                </article>
              )
            })}
          </div>
        ) : (
          !loading && (
            <div className="map-empty-state">
              {searchedLocation
                ? 'No matching places found for this category.'
                : 'Search a destination to discover nearby places.'}
            </div>
          )
        )}
      </div>

      <p className="map-disclaimer">
        Place information is provided by Geoapify. Map tiles are
        provided by OpenStreetMap contributors. Always verify
        opening hours and details before visiting.
      </p>

    </div>
  )
}
