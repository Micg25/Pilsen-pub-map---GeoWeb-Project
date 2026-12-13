cd ~/Desktop/Erasmus/Geoweb/geoweb-project
python3 -m http.server 8000

# 🍺 Pilsner Pub Map – Plzeň

An interactive web map application that shows all bars, pubs, and beer gardens in Plzeň (Pilsen), Czech Republic, and lets users rate the **Pilsner Urquell** beer served at each location.

## 🎯 Project Overview

This project was developed for the **KGM/GeoWeb** course. It demonstrates the application of web mapping technologies, geospatial web services, and web cartography principles.

### Features

- **Interactive map** built with **Leaflet.js** showing all pubs/bars/biergartens in Plzeň
- **Real-time data** fetched from **OpenStreetMap** via the **Overpass API**
- **Beer rating system** – rate the Pilsner Urquell at each pub (1–5 stars)
- **Search & filter** – find pubs by name or filter by rating
- **Marker clustering** – handles many markers cleanly using Leaflet.markercluster
- **GeoJSON export** – download all pub data + reviews as a GeoJSON file
- **Responsive design** – works on desktop and mobile
- **Offline-capable** – pub data is cached in localStorage for 24h

## 📁 Project Structure

```
geoweb-project/
├── index.html          # Main HTML page
├── css/
│   └── style.css       # Styles
├── js/
│   ├── config.js       # Configuration constants
│   ├── overpass.js      # Overpass API service
│   ├── storage.js       # LocalStorage persistence
│   ├── map.js           # Leaflet map management
│   ├── ui.js            # UI interactions
│   └── app.js           # Main entry point
├── data/                # (for static data if needed)
├── img/                 # (for images/icons)
└── README.md            # This file
```

## 🚀 How to Run

Since this is a pure client-side application (HTML + CSS + JS), you can open it directly or serve with any local web server:

### Option 1: Python simple server
```bash
cd geoweb-project
python3 -m http.server 8000
# Open http://localhost:8000
```

### Option 2: Open directly
Simply open `index.html` in a web browser. Note: some browsers may block Overpass API requests due to CORS when opening files directly. Using a local server is recommended.

## 📊 Data Source

Pub/bar/biergarten data is sourced from **OpenStreetMap** using the **Overpass API**. The query fetches all nodes and ways tagged with:
- `amenity=pub`
- `amenity=bar`
- `amenity=biergarten`

within the Plzeň bounding box (49.70°N – 49.80°N, 13.30°E – 13.45°E).



