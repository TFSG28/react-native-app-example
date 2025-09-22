import { View, StyleSheet, Button, Text } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useState, useEffect } from 'react'; 
import SelectDropdown from 'react-native-select-dropdown';
import { 
  requestForegroundPermissionsAsync, 
  getCurrentPositionAsync
} from 'expo-location';

// Replace this with your actual API key value
const API_KEY = process.env.GEOAPIFY_API_KEY;

interface MapMarker {
  id: string;
  coordinate: {
    latitude: number;
    longitude: number;
  };
  name: string;
}

interface Location {
  coords: {
    latitude: number;
    longitude: number;
  };
}

export default function MapScreen() {
  const [markers, setMarkers] = useState<MapMarker[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("commercial.supermarket");  
  const [location, setLocation] = useState<Location | null>(null);
  const [aux, setAux] = useState(false);
  const categories = [
    {title: "Supermarkets", value: "commercial.supermarket"}, 
    {title: "Restaurants", value: "catering.restaurant"}, 
    {title: "Pharmacies", value: "healthcare.pharmacy"}, 
    {title: "Hotels", value: "accommodation.hotel"}, 
    {title: "Gas Stations", value: "service.vehicle.fuel"}
  ];

  useEffect(() => {
    async function getCurrentLocation() {
      
      let { status } = await requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        alert('Permission to access location was denied');
        return;
      }

      let location = await getCurrentPositionAsync({});
      setLocation({coords: {latitude: location.coords.latitude, longitude: location.coords.longitude}});
      setAux(!aux);
    }

    getCurrentLocation();
  }, [aux]);

  const getMarkers = async (category = selectedCategory) => {
    if (!location) return; // Guard against null location
    
    try {
      // Use the selected category
      const response = await fetch(`https://api.geoapify.com/v2/places?categories=${category}&filter=circle:${location.coords.longitude},${location.coords.latitude},1000&apiKey=${API_KEY}`);
      
      const data = await response.json();

      const mappedMarkers = data.features.map((feature: any) => ({
        id: feature.properties.place_id,
        coordinate: {
          latitude: feature.geometry.coordinates[1],
          longitude: feature.geometry.coordinates[0],
        },
        name: feature.properties.name,
      }));
      
      setMarkers(mappedMarkers);
    } catch (error) {
      console.error('Error fetching markers:', error);
    }
  }

  return (
    <View style={styles.container}>
      {location ? (
        <MapView 
          style={styles.map} 
          customMapStyle={mapStyle}
          initialRegion={{
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
        >        
          {/* User location marker */}
          <Marker
            coordinate={{
              latitude: location.coords.latitude,
              longitude: location.coords.longitude
            }}
            title="You are here"
          >
            <View style={styles.userLocationMarker} />
          </Marker>
          
          {markers.map((marker) => (
            <Marker key={marker.id} coordinate={{latitude: marker.coordinate.latitude, longitude: marker.coordinate.longitude}} title={marker.name} />
          ))}
        </MapView>
      ) : (
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Loading map...</Text>
        </View>
      )}
      <View style={styles.buttonContainer}>
        <SelectDropdown
          data={categories}
          onSelect={(selectedItem, index) => {
            setSelectedCategory(selectedItem.value);    
          }}
          renderButton={(selectedItem, isOpened) => {
            return (
              <View style={styles.dropdownButtonStyle}>
                <Text style={styles.dropdownButtonTxtStyle}>
                  {(selectedItem && selectedItem.title) || 'Select Category'}
                </Text>
                <Text style={styles.dropdownButtonArrowStyle}>
                  {isOpened ? '▲' : '▼'}
                </Text>
              </View>
            );
          }}
          renderItem={(item, index, isSelected) => {
            return (
              <View style={{...styles.dropdownItemStyle, ...(isSelected && {backgroundColor: '#D2D9DF'})}}>
                <Text style={styles.dropdownItemTxtStyle}>{item.title}</Text>
              </View>
            );
          }}
          showsVerticalScrollIndicator={false}
          dropdownStyle={styles.dropdownMenuStyle}
        />
        <Button title="Refresh Markers" onPress={() => getMarkers()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#25292e',
    justifyContent: 'center',
    alignItems: 'center',
  },
  map: {
    width: '100%',
    height: '100%'
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: 18,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    width: '90%',
    gap: 10
  },
  dropdownButtonStyle: {
    width: '100%',
    height: 50,
    backgroundColor: '#E9ECEF',
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  dropdownButtonTxtStyle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '500',
    color: '#151E26',
  },
  dropdownButtonArrowStyle: {
    fontSize: 18,
  },
  dropdownMenuStyle: {
    backgroundColor: '#E9ECEF',
    borderRadius: 8,
  },
  dropdownItemStyle: {
    width: '100%',
    flexDirection: 'row',
    paddingHorizontal: 12,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
  },
  dropdownItemTxtStyle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '500',
    color: '#151E26',
  },
  userLocationMarker: {
    height: 24,
    width: 24,
    backgroundColor: '#4285F4',
    borderRadius: 12,
    borderWidth: 3,
    borderColor: 'white',
    // Add shadow for better visibility
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 4,
  },
});

const mapStyle = [
  {
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#1d2c4d"
      }
    ]
  },
  {
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#8ec3b9"
      }
    ]
  },
  {
    "elementType": "labels.text.stroke",
    "stylers": [
      {
        "color": "#1a3646"
      }
    ]
  },
  {
    "featureType": "administrative.country",
    "elementType": "geometry.stroke",
    "stylers": [
      {
        "color": "#4b6878"
      }
    ]
  },
  {
    "featureType": "administrative.land_parcel",
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#64779e"
      }
    ]
  },
  {
    "featureType": "administrative.province",
    "elementType": "geometry.stroke",
    "stylers": [
      {
        "color": "#4b6878"
      }
    ]
  },
  {
    "featureType": "landscape.man_made",
    "elementType": "geometry.stroke",
    "stylers": [
      {
        "color": "#334e87"
      }
    ]
  },
  {
    "featureType": "landscape.natural",
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#023e58"
      }
    ]
  },
  {
    "featureType": "poi",
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#283d6a"
      }
    ]
  },
  {
    "featureType": "poi",
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#6f9ba5"
      }
    ]
  },
  {
    "featureType": "poi",
    "elementType": "labels.text.stroke",
    "stylers": [
      {
        "color": "#1d2c4d"
      }
    ]
  },
  {
    "featureType": "poi.park",
    "elementType": "geometry.fill",
    "stylers": [
      {
        "color": "#023e58"
      }
    ]
  },
  {
    "featureType": "poi.park",
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#3C7680"
      }
    ]
  },
  {
    "featureType": "road",
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#304a7d"
      }
    ]
  },
  {
    "featureType": "road",
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#98a5be"
      }
    ]
  },
  {
    "featureType": "road",
    "elementType": "labels.text.stroke",
    "stylers": [
      {
        "color": "#1d2c4d"
      }
    ]
  },
  {
    "featureType": "road.highway",
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#2c6675"
      }
    ]
  },
  {
    "featureType": "road.highway",
    "elementType": "geometry.stroke",
    "stylers": [
      {
        "color": "#255763"
      }
    ]
  },
  {
    "featureType": "road.highway",
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#b0d5ce"
      }
    ]
  },
  {
    "featureType": "road.highway",
    "elementType": "labels.text.stroke",
    "stylers": [
      {
        "color": "#023e58"
      }
    ]
  },
  {
    "featureType": "transit",
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#98a5be"
      }
    ]
  },
  {
    "featureType": "transit",
    "elementType": "labels.text.stroke",
    "stylers": [
      {
        "color": "#1d2c4d"
      }
    ]
  },
  {
    "featureType": "transit.line",
    "elementType": "geometry.fill",
    "stylers": [
      {
        "color": "#283d6a"
      }
    ]
  },
  {
    "featureType": "transit.station",
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#3a4762"
      }
    ]
  },
  {
    "featureType": "water",
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#0e1626"
      }
    ]
  },
  {
    "featureType": "water",
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#4e6d70"
      }
    ]
  }
]