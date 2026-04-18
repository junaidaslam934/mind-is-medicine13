// Test Script for Fixed Hail Report Generator
// Tests the corrected data structure handling

// Your actual data structure from the image
const testInputData = {
  "totalReports": 35,
  "hailReports": [
    {
      "id": "6651c783707adfb711710ed8",
      "location": {
        "latitude": 35.560006215303,
        "longitude": -97.440007877357,
        "place": "lake aluma",
        "state": "ok",
        "country": "us"
      },
      "report": {
        "name": "2 mi N Lake Aluma",
        "timestamp": 1716501240,
        "datetime": "2024-05-23T16:54:00-05:00",
        "hailSizeIN": 1.75,
        "hailSizeMM": 44.45,
        "reporter": "mping",
        "comments": "Report from mPING: Golf Ball (1.75 in.)."
      },
      "relativeTo": {
        "lat": 35.46883,
        "long": -97.517981,
        "bearing": 35,
        "bearingENG": "NE",
        "distanceKM": 12.353,
        "distanceMI": 7.676
      }
    },
    {
      "id": "6651c782707adfb711710a59",
      "location": {
        "latitude": 35.470006195544,
        "longitude": -97.520007890262,
        "place": "oklahoma city",
        "state": "ok",
        "country": "us"
      },
      "report": {
        "name": "Oklahoma City",
        "timestamp": 1716500160,
        "datetime": "2024-05-23T16:36:00-05:00",
        "hailSizeIN": 1,
        "hailSizeMM": 25.4,
        "reporter": "mping",
        "comments": "Report from mPING: Quarter (1.00 in.)."
      },
      "relativeTo": {
        "lat": 35.46883,
        "long": -97.517981,
        "bearing": 305,
        "bearingENG": "NW",
        "distanceKM": 0.225,
        "distanceMI": 0.14
      }
    }
  ]
};

// Simulate N8N input structure
const hailData = [{ json: testInputData }];

// Include the corrected processing logic
const CONFIG = {
  PROPERTY_RADIUS_MI: 1.0,
  MAX_FILTER_MI: 5.0,
  RING_RADII: [1, 3, 5],
  SEVERITY_THRESHOLDS: {
    SMALL: 1.0,
    MEDIUM: 2.0,
    LARGE: 3.0
  }
};

function capitalizeWords(str) {
  if (!str) return '';
  return str.toString().split(' ').map(word =>
    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
  ).join(' ');
}

function cleanPlaceName(rawName) {
  if (!rawName) return '';
  const cleaned = rawName.replace(/^\s*\d+\s*mi(?:\s*[NSEW]{1,3})?\s*(?:of\s+)?/i, '').trim();
  return capitalizeWords(cleaned);
}

function formatPlaceDetails(placeObj) {
  if (!placeObj) return '';
  const parts = [];
  if (placeObj.county) parts.push(`${capitalizeWords(placeObj.county)} Co.`);
  if (placeObj.state) parts.push(placeObj.state.toUpperCase());
  if (placeObj.country) parts.push(placeObj.country.toUpperCase());
  return parts.join(', ');
}

function formatDate(date, fmt = 'full') {
  if (!date || isNaN(date)) return 'N/A';
  if (fmt === 'iso') {
    return date.toISOString().replace('.000Z', '').replace('T', ' ');
  }
  return date.toString();
}

// Test the corrected data processing
function testDataProcessing(hailData) {
  console.log('🧪 Testing data structure handling...');
  
  // Handle different input data structures
  let items = [];
  if (hailData && hailData.length > 0) {
    const firstItem = hailData[0].json || hailData[0];
    
    // Check if data is nested under hailReports (your actual structure)
    if (firstItem.hailReports && Array.isArray(firstItem.hailReports)) {
      console.log('✅ Found hailReports array with', firstItem.hailReports.length, 'items');
      // Convert hailReports array to expected format
      items = firstItem.hailReports.map(report => ({
        json: report
      }));
    } else if (Array.isArray(firstItem)) {
      // Data is already an array
      items = firstItem.map(item => ({ json: item }));
    } else {
      // Single item or direct structure
      items = hailData;
    }
  } else {
    items = [];
  }

  console.log('📊 Processing', items.length, 'hail events');

  const filteredReports = [];

  for (const it of items) {
    const json = it.json || {};
    const report = json.report || {};
    const place = json.place || {};
    const loc = json.location || {};
    const rel = json.relativeTo || {};
    
    // Get distance
    const distanceMI = typeof rel.distanceMI === 'number' ? rel.distanceMI : parseFloat(rel.distanceMI) || 0;

    // Get hail size
    const hailSize = report.hailSizeIN || report.hailIN || report.detail?.hailIN || 0;

    // Parse datetime
    const dateISO = report.datetime || report.dateTimeISO || report.datetimeISO || report.timestamp;
    let dateObj = null;
    if (dateISO) {
      dateObj = new Date(dateISO);
      if (isNaN(dateObj) && report.timestamp) {
        const ts = Number(report.timestamp);
        if (!isNaN(ts)) {
          dateObj = new Date(ts * 1000);
        }
      }
    }

    // Filter reports within 5 miles
    if (distanceMI <= CONFIG.MAX_FILTER_MI) {
      const processedReport = {
        dateObj,
        dateRaw: dateISO,
        locationName: cleanPlaceName(report.name || place.name || loc.place || ''),
        placeDetails: formatPlaceDetails(place),
        hailSize,
        distanceMI,
        bearing: rel.bearing,
        bearingENG: rel.bearingENG || 'N/A',
        raw: json
      };
      filteredReports.push(processedReport);
      console.log('✅ Added report:', processedReport.locationName, processedReport.hailSize + '"', processedReport.distanceMI + 'mi');
    } else {
      console.log('❌ Filtered out:', report.name, 'at', distanceMI + 'mi (too far)');
    }
  }

  console.log('\n📋 Final Results:');
  console.log(`Total input reports: ${items.length}`);
  console.log(`Filtered reports: ${filteredReports.length}`);
  
  if (filteredReports.length > 0) {
    console.log('\n📊 Sample filtered reports:');
    filteredReports.forEach((report, index) => {
      console.log(`${index + 1}. ${report.locationName} - ${report.hailSize}" hail at ${report.distanceMI}mi ${report.bearingENG}`);
    });
  } else {
    console.log('❌ No reports within 5 miles - check your distance filtering!');
  }

  return filteredReports;
}

// Run the test
const result = testDataProcessing(hailData);

if (result.length > 0) {
  console.log('\n✅ SUCCESS: Data structure handling is working correctly!');
  console.log('✅ Your N8N node should now populate the HTML table with actual data.');
} else {
  console.log('\n❌ ISSUE: No reports were processed. Check the distance filtering logic.');
}

