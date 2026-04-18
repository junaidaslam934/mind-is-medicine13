// Complete N8N Workflow Example for Wind Data to PDF Generation
// This shows the complete flow from wind data to PDF generation

// Step 1: Wind Data Source Node (HTTP Request or Database)
// Input: API call to get wind events
// Output: Array of 351 wind event objects

// Step 2: Data Transformation Node (Code Node)
// This is the main transformation logic:

const windEvents = $input.all()[0].json; // Your 351 wind events

// Metadata for the report (customize these values)
const metadata = {
  claimNumber: "CLM-2025-001",
  insuredName: "John Smith",
  address: "123 Main Street, Oklahoma City, OK 73101",
  coordinates: { lat: 35.4676, lng: -97.5164 },
  dateOfLoss: "2025-06-17",
  analystName: "Weather Analyst",
  analystEmail: "analyst@weatherpro.com"
};

// Main transformation function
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
    
    // Calculate max wind at different distances (assuming property is at distanceMI = 0)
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
  
  // Create wind vectors for map overlay (top 8 events)
  const windVectors = windEvents
    .sort((a, b) => b.windSpeedMPH - a.windSpeedMPH)
    .slice(0, 8)
    .map(event => {
      const bearing = event.bearing;
      const mph = event.windSpeedMPH;
      
      // Convert bearing to flow direction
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
  
  // Determine wind highlight class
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
  
  // Return template variables
  return {
    // Header variables
    report_title: "Historical Wind Analysis Report",
    report_type: "Insurance Claim",
    report_id: `RPT-${Date.now()}`,
    brand_name: "Weather Analytics Pro",
    logo_url: "https://example.com/logo.png",
    
    // Meta variables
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
    
    // Wind highlight
    wind_highlight_class: windHighlightClass,
    wind_max_at_location: maxWindEvent.windSpeedMPH,
    wind_max_at_location_date: new Date(maxWindEvent.dateTime).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }),
    
    // Map variables
    map_image_url: "https://example.com/map-tiles/static-map.png",
    use_tiles: false,
    show_rings: true,
    show_pin: true,
    pin_label: "Property Location",
    show_osm_attr: true,
    px_1mi: "120",
    px_3mi: "360", 
    px_5mi: "600",
    
    // Wind vectors for map
    wind_vectors: windVectors,
    
    // Storm events table
    events: stormEvents,
    
    // Timezone note
    timezone_note: "All times shown in Central Time (CT).",
    
    // Supplemental data (replace with actual API calls)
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
    
    // Footer variables
    contact_phone: "(555) 123-4567",
    contact_url: "https://weatheranalytics.com",
    copyright_year: new Date().getFullYear()
  };
}

// Execute transformation
return transformWindDataToTemplate(windEvents, metadata);

// Step 3: HTML Template Node (HTML Template)
// Use your HTML template with the variables from Step 2

// Step 4: PDF Generation Node (HTML/CSS to PDF)
// Convert the filled HTML template to PDF

// Step 5: Output Node (Save to file or send via email)
// Save the generated PDF or send it to stakeholders

