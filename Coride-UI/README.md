# CoRide UI# CoRide UI



A modern, responsive web application for carpooling and ride-sharing built with React, Vite, and TailwindCSS. CoRide connects drivers and passengers within the NIET community to facilitate convenient and eco-friendly transportation.React + Vite + Tailwind frontend for the Co-Ride Spring Boot backend.



## 📋 Table of Contents## Features



- [Features](#features)- Auth UI with client-side `@niet.co.in` validation

- [Project Structure](#project-structure)- Dashboard with available rides from `/api/rides`

- [Installation](#installation)- Driver ride posting with PostGIS-compatible point payloads

- [Configuration](#configuration)- Passenger ride request flow (`POST /api/bookings/request`)

- [Running the Application](#running-the-application)- Driver booking acceptance flow (`PATCH /api/bookings/{id}/accept?driverId=...`)

- [Core Functionalities](#core-functionalities)- Passenger booking status list (`PENDING`, `ACCEPTED`, `REJECTED`, `COMPLETED`)

- [User Roles](#user-roles)- Mobile-responsive blue/white Uber-like aesthetic

- [Components Overview](#components-overview)

- [API Integration](#api-integration)## Quick start

- [Technologies Used](#technologies-used)

- [Development Workflow](#development-workflow)1. Ensure backend is running at `http://localhost:8080`.

2. Copy `.env.example` to `.env` if needed.

## ✨ Features3. Install dependencies and run frontend.



### For Drivers## Coordinate payload format

- **Create Rides**: Post available rides with pickup location, destination, departure time, and number of seats

- **Interactive Map**: Visual location selection using Leaflet mapsThe backend expects JTS/GeoJSON-style points for `startLocation` and `endLocation`:

- **Manage Bookings**: View and accept/reject passenger ride requests

- **View Driver Bookings**: Track all incoming booking requests for your rides```json

{

### For Passengers  "type": "Point",

- **Browse Rides**: View all available rides in the system  "coordinates": [77.5000, 28.6500]

- **Request Rides**: Request seats for any available ride with flexible seat selection}

- **Track Bookings**: Monitor all ride requests and their statuses```

- **View Booking Status**: See real-time status updates (Pending, Accepted, Rejected, Completed)

Coordinates are `[longitude, latitude]`.

### General Features

- **Secure Authentication**: Email-based login/signup restricted to NIET domain (@niet.co.in)## Google Maps integration

- **Role-Based Access**: Different UI and capabilities based on user role (Driver/Passenger)

- **Persistent Sessions**: Auto-save user session in browser local storage`CreateRideForm` now includes:

- **Real-Time Updates**: Refresh data to sync latest rides and bookings

- **Responsive Design**: Mobile-friendly interface using TailwindCSS- Pickup/Destination search bars with Google Places Autocomplete

- Click-to-place map mode for Pickup and Destination markers

## 📁 Project Structure- Blue marker for Pickup, Green marker for Destination

- Route line between points via DirectionsService

```

Coride-UI/Set the key in `.env`:

├── public/

├── src/```bash

│   ├── components/          # React componentsVITE_GOOGLE_MAPS_API_KEY=your_browser_api_key_here

│   │   ├── AuthPage.jsx    # Login/Signup page```

│   │   ├── Dashboard.jsx   # Main rides display & ride request UI

│   │   ├── BookingList.jsx # Display bookings (driver/passenger view)### Secure API key setup

│   │   ├── CreateRideForm.jsx  # Form for creating new rides

│   │   ├── MapPicker.jsx   # Interactive map for location selectionFrontend map keys are browser keys and are visible to clients, so secure them at provider level:

│   │   ├── LocationSearchInput.jsx  # Location autocomplete input

│   │   └── RideLocationPickerMap.jsx # Ride location display map1. Create a **Browser key** in Google Cloud Console.

│   ├── api/2. Restrict key by **HTTP referrers** (e.g. `http://localhost:5173/*`, your production domain).

│   │   └── api.js          # Axios API service & endpoints3. Restrict key by **APIs** to only the required ones:

│   ├── App.jsx             # Root application component  - Maps JavaScript API

│   ├── main.jsx            # Application entry point  - Places API

│   └── index.css           # Global styles  - Directions API

├── package.json            # Project dependencies & scripts4. Do not commit your real `.env` file; keep only `.env.example` in git.

├── vite.config.js          # Vite configuration
├── tailwind.config.js      # TailwindCSS configuration
└── postcss.config.js       # PostCSS configuration
```

## 🚀 Installation

### Prerequisites
- Node.js 16.x or higher
- npm or yarn package manager

### Steps

1. **Navigate to the UI directory**:
   ```bash
   cd Coride-UI
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Verify installation**:
   ```bash
   npm list
   ```

## ⚙️ Configuration

### Environment Variables

Create a `.env` or `.env.local` file in the `Coride-UI` directory:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

**Key Variables:**
- `VITE_API_BASE_URL`: Backend API base URL (defaults to `/api` if not set)

### API Configuration

The API service in `src/api/api.js` is pre-configured with:
- **Timeout**: 10 seconds
- **Content-Type**: application/json
- **Error Handling**: Automatic error message extraction from API responses

## 🏃 Running the Application

### Development Server

Start the Vite development server with hot module reloading:

```bash
npm run dev
```

The application will be available at `http://localhost:5173` (or the next available port).

### Production Build

Create an optimized production build:

```bash
npm run build
```

Build output will be in the `dist/` directory.

### Preview Build

Preview the production build locally:

```bash
npm run preview
```

## 🎯 Core Functionalities

### 1. Authentication (AuthPage.jsx)

**Purpose**: Secure user login and registration

**Features**:
- Toggle between login and signup modes
- Email validation (restricted to @niet.co.in domain)
- Password-based authentication
- Persistent session storage
- Role selection (Passenger/Driver)

**Flow**:
1. User enters email (must be @niet.co.in)
2. For signup: Enter name, email, and password
3. For login: Enter existing email and password
4. Role selection defaults to PASSENGER but can be changed
5. Session is saved to localStorage for persistence

### 2. Dashboard (Dashboard.jsx)

**Purpose**: Display available rides and handle ride requests

**For Drivers**:
- Access to "Create Ride Form" to post new rides
- View all rides they've created
- Cannot request their own rides

**For Passengers**:
- Browse all available rides
- Select number of seats needed
- Request rides with one click
- See driver information and ride details

**Ride Details Displayed**:
- Route: Start Point → Destination
- Available Seats
- Driver Name/Email
- Start Time
- Booking status indicators

### 3. Create Ride Form (CreateRideForm.jsx)

**Purpose**: Allow drivers to create and post new rides

**Input Fields**:
- **Start Point**: Text input or auto-filled from map selection
- **Destination**: Text input or auto-filled from map selection
- **Start Latitude/Longitude**: Coordinates (manual input or GPS)
- **End Latitude/Longitude**: Coordinates (manual input or map selection)
- **Start Time**: Date and time picker
- **Available Seats**: Number input (1-10 typically)

**Location Input Methods**:
1. **Manual Input**: Type location name (stored as text)
2. **Current Location**: Use browser geolocation
3. **Map Picker**: Click on interactive map to set coordinates

**Validation**:
- All required fields must be filled
- Coordinates must be valid numbers
- Start time must be provided

### 4. Booking Management (BookingList.jsx)

**Purpose**: Display and manage ride bookings

**Status Types**:
- **PENDING**: Awaiting driver acceptance (amber)
- **ACCEPTED**: Driver approved the booking (green)
- **REJECTED**: Driver declined the booking (red)
- **COMPLETED**: Ride was completed (blue)

**Driver Actions**:
- View all booking requests for their rides
- Accept pending bookings with one click

**Passenger View**:
- View all submitted ride requests
- Monitor booking status changes
- See driver and ride information

### 5. Map Features (MapPicker.jsx & RideLocationPickerMap.jsx)

**Purpose**: Visual location selection and ride display

**MapPicker.jsx**:
- Interactive Leaflet map for selecting pickup and drop locations
- Click to set coordinates
- Displays current location marker
- Integrates with location search input

**RideLocationPickerMap.jsx**:
- Display-only map showing ride route
- Visualize pickup and drop locations
- Integrated ride information overlay

**Map Library**: Leaflet with React bindings (react-leaflet)

### 6. Location Search (LocationSearchInput.jsx)

**Purpose**: Allow users to search and select locations

**Features**:
- Text input with location autocomplete
- Integration with map picker
- Real-time suggestions
- Coordinate conversion for backend

## 👥 User Roles

### Passenger
- Can view all available rides
- Can request seats for any ride
- Cannot create rides
- Can view and track booking status
- Cannot manage bookings

**Typical Flow**:
1. Login as PASSENGER
2. View available rides in Dashboard
3. Select ride and number of seats
4. Click "Request Ride"
5. Wait for driver to accept/reject
6. View booking status in BookingList

### Driver
- Can create new rides
- Can view all available rides
- Cannot request other rides (but see their own)
- Can view and accept/reject booking requests
- Can manage available seats and ride details

**Typical Flow**:
1. Login as DRIVER
2. Fill "Create Ride Form" with route details
3. Post ride and see it in Dashboard
4. View incoming booking requests
5. Accept or reject passenger requests
6. Track booked seats

## 🧩 Components Overview

| Component | Purpose | Props | State |
|-----------|---------|-------|-------|
| **App.jsx** | Root component, session management, data fetching | - | session, rides, bookings, loading |
| **AuthPage** | Login/Signup form | onAuthSuccess | mode, form, loading, error |
| **Dashboard** | Ride listing & request UI | session, rides, onRefresh, loading | requestSeats, error |
| **CreateRideForm** | Driver ride creation | driver, onCreated | form, loading, message |
| **BookingList** | Booking display & management | title, bookings, isDriverView, onDriverAction | - |
| **MapPicker** | Interactive location selection | onLocationSelect, rideId | markers |
| **LocationSearchInput** | Location autocomplete | onLocationSelect | searchTerm |
| **RideLocationPickerMap** | Display-only ride map | ride | - |

## 🔗 API Integration

### Base URL
```
/api (relative) or http://localhost:8080/api (absolute)
```

### Endpoints Used

#### Users
- **POST** `/users` - Sign up new user
- **GET** `/users` - Get all users

#### Rides
- **GET** `/rides` - Get all rides
- **POST** `/rides` - Create new ride

#### Bookings
- **POST** `/bookings/request` - Request ride (passenger)
- **PATCH** `/bookings/{id}/accept` - Accept booking (driver)
- **GET** `/bookings/passenger/{passengerId}` - Get passenger bookings
- **GET** `/bookings/ride/{rideId}` - Get bookings for a ride

### Request/Response Format

**Ride Object**:
```json
{
  "id": 1,
  "driver": {
    "id": 1,
    "name": "John Doe",
    "email": "john@niet.co.in"
  },
  "startPoint": "NIET Gate",
  "destination": "Noida City Center",
  "startTime": "2024-04-24 10:30:00",
  "availableSeats": 3,
  "startLatitude": 28.5355,
  "startLongitude": 77.3910,
  "endLatitude": 28.5741,
  "endLongitude": 77.3571
}
```

**Booking Object**:
```json
{
  "id": 1,
  "ride": {
    "id": 1,
    "startPoint": "NIET Gate",
    "destination": "Noida City Center"
  },
  "passenger": {
    "id": 2,
    "name": "Jane Smith",
    "email": "jane@niet.co.in"
  },
  "status": "PENDING",
  "seatsRequested": 2
}
```

## 🛠️ Technologies Used

### Frontend Framework
- **React 18.3.1**: UI library with hooks
- **Vite 5.4.19**: Fast build tool and dev server
- **React DOM 18.3.1**: React rendering to DOM

### Styling
- **TailwindCSS 3.4.17**: Utility-first CSS framework
- **PostCSS 8.5.3**: CSS transformation
- **Autoprefixer 10.4.20**: Vendor prefix automation

### Mapping
- **Leaflet 1.9.4**: Interactive map library
- **React Leaflet 4.2.1**: React bindings for Leaflet

### API & HTTP
- **Axios 1.9.0**: HTTP client with interceptors

### Development
- **@vitejs/plugin-react 4.4.1**: React plugin for Vite
- **ESM Modules**: Native ES module support

## 📝 Development Workflow

### Adding a New Feature

1. **Create Component**:
   ```bash
   # Create new component in src/components/NewFeature.jsx
   ```

2. **Import in App.jsx or Parent**:
   ```jsx
   import NewFeature from "./components/NewFeature";
   ```

3. **Add API Endpoint** (if needed in `src/api/api.js`):
   ```javascript
   newFeatureEndpoint: () => api.get("/new-endpoint"),
   ```

4. **Test with Dev Server**:
   ```bash
   npm run dev
   ```

5. **Build for Production**:
   ```bash
   npm run build
   ```

### Code Style Guidelines

- Use functional components and React hooks
- Keep components focused and single-responsibility
- Use descriptive variable names
- Document complex logic with comments
- Follow TailwindCSS naming conventions
- Use proper error handling in API calls

### Debugging

1. **Browser DevTools**: F12 to open
2. **React DevTools**: Check component props and state
3. **Network Tab**: Verify API requests and responses
4. **Console**: Check for errors and logs
5. **Local Storage**: View session data (browser > Application > Local Storage)

## 🐛 Troubleshooting

### API Connection Issues
- Verify `VITE_API_BASE_URL` is set correctly
- Check if backend server is running on the configured port
- Look for CORS errors in browser console

### Location Not Updating
- Check browser geolocation permissions
- Ensure coordinates are valid numbers
- Verify map library is loaded

### Session Not Persisting
- Check if localStorage is enabled
- Clear browser cache if needed
- Verify session object structure

### Styling Issues
- Ensure TailwindCSS is properly built
- Clear browser cache
- Check for CSS conflicts

## 📞 Support

For issues or questions:
1. Check application logs in browser console
2. Review API responses in Network tab
3. Verify backend is running and API is accessible
4. Check that user has appropriate role for the action

---

**Version**: 0.0.1  
**Last Updated**: April 2024  
**Status**: Active Development
