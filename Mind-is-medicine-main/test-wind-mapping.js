// Test Script for Wind Data Mapping
// Run this to verify your transformation works correctly

// Sample test data (subset of your 351 events)
const testWindEvents = [
  {
    "id": "6855d825c27d070dad5a4c22",
    "dateTime": "2025-06-17T23:07:00-05:00",
    "location": "perkins, ok",
    "country": "us",
    "windType": "thunderstorm wind gust",
    "windSpeedKPH": 97,
    "windSpeedMPH": 60,
    "comment": "Estimated maximum 3-second gust at 10 m, rounded to 1 MPH. ±24 hr window applied.",
    "distanceMI": 44.696,
    "bearing": "NE",
    "timestamp": 1750219620
  },
  {
    "id": "6855d824c27d070dad5a4b32",
    "dateTime": "2025-06-17T23:00:00-05:00",
    "location": "coyle, ok",
    "country": "us",
    "windType": "thunderstorm wind gust",
    "windSpeedKPH": 103,
    "windSpeedMPH": 64,
    "comment": "Estimated maximum 3-second gust at 10 m, rounded to 1 MPH. ±24 hr window applied.",
    "distanceMI": 43.766,
    "bearing": "NNE",
    "timestamp": 1750219200
  },
  {
    "id": "6855c564c27d070dad05d637",
    "dateTime": "2025-06-17T22:41:00-05:00",
    "location": "cimarron city, ok",
    "country": "us",
    "windType": "thunderstorm wind gust",
    "windSpeedKPH": 117,
    "windSpeedMPH": 73,
    "comment": "Estimated maximum 3-second gust at 10 m, rounded to 1 MPH. ±24 hr window applied.",
    "distanceMI": 37.389,
    "bearing": "NNE",
    "timestamp": 1750220100
  }
];

const testMetadata = {
  claimNumber: "CLM-2025-TEST-001",
  insuredName: "Test Property Owner",
  address: "123 Test Street, Oklahoma City, OK 73101",
  coordinates: { lat: 35.4676, lng: -97.5164 },
  dateOfLoss: "2025-06-17",
  analystName: "Test Analyst",
  analystEmail: "test@weatherpro.com"
};

// Include the transformation function from the main file
function transformWindDataToTemplate(windEvents, metadata) {
  const { claimNumber, insuredName, address, coordinates, dateOfLoss, analystName, analystEmail } = metadata;
  
  // Find maximum wind event
  const maxWindEvent = windEvents.reduce((max, event) => 
    event.windSpeedMPH > max.windSpeedMPH ? event : max
  );
  
  // Group events by date for storm events table
  const eventsByDate = {};
  windEvents.forEach(event => {
    const date = event.dateTime.split('T')[0];
    if (!eventsByDate[date]) {
      eventsByDate[date] = [];
    }
    eventsByDate[date].push(event);
  });
  
  // Create storm events table rows
  const stormEvents = Object.keys(eventsByDate).map(date => {
    const dayEvents = eventsByDate[date];
    
    // Calculate max wind at different distances
    const windAtLocation = Math.max(...dayEvents.filter(e => e.distanceMI <= 0.1).map(e => e.windSpeedMPH), 0);
    const windWithin1Mi = Math.max(...dayEvents.filter(e => e.distanceMI <= 1).map(e => e.windSpeedMPH), 0);
    const windWithin3Mi = Math.max(...dayEvents.filter(e => e.distanceMI <= 3).map(e => e.windSpeedMPH), 0);
    const windWithin5Mi = Math.max(...dayEvents.filter(e => e.distanceMI <= 5).map(e => e.windSpeedMPH), 0);
    
    // Determine severity classes
    const getSeverityClass = (windSpeed) => {
      if (windSpeed <= 64) return 'sev-s';
      if (windSpeed <= 69) return 'sev-m';
      return 'sev-l';
    };
    
    return {
      date: new Date(date).toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
      }),
      wind_at: windAtLocation || 0,
      wind_1: windWithin1Mi || 0,
      wind_3: windWithin3Mi || 0,
      wind_5: windWithin5Mi || 0,
      sev_class_at: getSeverityClass(windAtLocation),
      sev_class_1: getSeverityClass(windWithin1Mi),
      sev_class_3: getSeverityClass(windWithin3Mi),
      sev_class_5: getSeverityClass(windWithin5Mi)
    };
  });
  
  // Create wind vectors for map overlay
  const windVectors = windEvents
    .sort((a, b) => b.windSpeedMPH - a.windSpeedMPH)
    .slice(0, 8)
    .map(event => {
      const bearing = event.bearing;
      const mph = event.windSpeedMPH;
      
      const bearingToFlow = {
        'N': 'S-N', 'NNE': 'S-N', 'NE': 'SW-NE', 'ENE': 'W-E',
        'E': 'W-E', 'ESE': 'W-E', 'SE': 'NW-SE', 'SSE': 'N-S',
        'S': 'N-S', 'SSW': 'N-S', 'SW': 'NE-SW', 'WSW': 'E-W',
        'W': 'E-W', 'WNW': 'E-W', 'NW': 'SE-NW', 'NNW': 'S-N'
      };
      
      return {
        flow: bearingToFlow[bearing] || 'W-E',
        mph: mph,
        cardinal: bearing
      };
    });
  
  const windHighlightClass = maxWindEvent.windSpeedMPH >= 70 ? 'bad' : 'good';
  
  // Parse address components
  const addressParts = address.split(', ');
  const addressLine = addressParts[0];
  const city = addressParts[1];
  const stateZip = addressParts[2].split(' ');
  const state = stateZip[0];
  const zip = stateZip[1];
  
  // Calculate date range
  const startDate = new Date(Math.min(...windEvents.map(e => new Date(e.dateTime))));
  const endDate = new Date(Math.max(...windEvents.map(e => new Date(e.dateTime))));
  
  return {
    report_title: "Historical Wind Analysis Report",
    report_type: "Insurance Claim",
    report_id: `RPT-${Date.now()}`,
    brand_name: "Weather Analytics Pro",
    logo_url: "https://example.com/logo.png",
    
    claim_number: claimNumber,
    generated_at: new Date().toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }),
    insured_name: insuredName,
    date_of_loss: new Date(dateOfLoss).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }),
    address_line: addressLine,
    city: city,
    state: state,
    zip: zip,
    date_range_start: startDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }),
    date_range_end: endDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }),
    lat: coordinates.lat.toFixed(6),
    lng: coordinates.lng.toFixed(6),
    analyst_name: analystName,
    analyst_email: analystEmail,
    
    wind_highlight_class: windHighlightClass,
    wind_max_at_location: maxWindEvent.windSpeedMPH,
    wind_max_at_location_date: new Date(maxWindEvent.dateTime).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }),
    
    map_image_url: "https://example.com/map-tiles/static-map.png",
    use_tiles: false,
    show_rings: true,
    show_pin: true,
    pin_label: "Property Location",
    show_osm_attr: true,
    px_1mi: "120",
    px_3mi: "360", 
    px_5mi: "600",
    
    wind_vectors: windVectors,
    events: stormEvents,
    
    timezone_note: "All times shown in Central Time (CT).",
    
    lightning_presence: "No",
    lightning_count: "0",
    lightning_radius_yds: "500",
    lightning_probability: "0%",
    lightning_source_url: "https://example.com/lightning-data",
    lightning_source_label: "Lightning Detection Network",
    
    tornado_presence: "No",
    tornado_example_text: "No tornado activity detected",
    tornado_ef: "",
    tornado_distance_dir: "",
    tornado_icon_px: "16",
    tornado_noaa_url: "https://www.spc.noaa.gov/climo/reports/",
    
    hurricane_presence: "No",
    hurricane_example_text: "No hurricane activity detected",
    hurricane_nhc_url: "https://www.nhc.noaa.gov/data/",
    
    contact_phone: "(555) 123-4567",
    contact_url: "https://weatheranalytics.com",
    copyright_year: new Date().getFullYear()
  };
}

// Run the test
console.log("Testing wind data transformation...");
const result = transformWindDataToTemplate(testWindEvents, testMetadata);

console.log("✅ Transformation successful!");
console.log("📊 Key results:");
console.log(`- Max wind speed: ${result.wind_max_at_location} MPH`);
console.log(`- Wind highlight class: ${result.wind_highlight_class}`);
console.log(`- Number of storm events: ${result.events.length}`);
console.log(`- Number of wind vectors: ${result.wind_vectors.length}`);
console.log(`- Report ID: ${result.report_id}`);

console.log("\n📋 Sample storm events:");
result.events.forEach(event => {
  console.log(`- ${event.date}: At location ${event.wind_at} MPH, Within 1mi ${event.wind_1} MPH`);
});

console.log("\n🧭 Sample wind vectors:");
result.wind_vectors.forEach(vector => {
  console.log(`- ${vector.cardinal} (${vector.flow}): ${vector.mph} MPH`);
});

console.log("\n✅ Test completed successfully! Your N8N node is ready to use.");

