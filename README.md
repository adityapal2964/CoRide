# Co-Ride: Intelligent Ride-Sharing System

![Co-Ride Banner](https://via.placeholder.com/1200x300?text=Co-Ride:+Intelligent+Ride-Sharing+System)

[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.3.5-6DB33F?style=flat&logo=spring-boot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=flat&logo=react&logoColor=black)](https://reactjs.org/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-11.18-E91E63?style=flat&logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-13%2B-336791?style=flat&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![PostGIS](https://img.shields.io/badge/PostGIS-Enabled-1E8CBE?style=flat&logo=postgresql&logoColor=white)](https://postgis.net/)

## 📖 Overview

**Co-Ride** is a community-focused, intelligent ride-sharing platform specifically designed for the NIET community. It aims to provide a faster user onboarding process, reduce travel costs, and offer a collaborative commute experience. The platform features a map-first interface, intelligent spatial ride matching powered by PostGIS, and role-specific dashboards to ensure a seamless experience for both passengers and drivers.

## ✨ Features

- **🗺️ Map-First UI**: Intuitive, interactive map interface powered by Leaflet.js for easy ride exploration and booking.
- **📍 Intelligent Spatial Matching**: Uses PostgreSQL with PostGIS and JTS Topology Suite for highly accurate, location-based ride discovery.
- **👥 Role-Specific Dashboards**: Tailored experiences and workflows for both drivers and passengers.
- **🔄 Real-Time Booking Workflow**: Robust request, accept, reject, and complete lifecycle for all ride bookings.
- **🔐 Secure Access**: Integrated Spring Security for safe authentication and authorization.
- **📊 User Activity Tracking**: Monitor ride history, frequent destinations, and overall user engagement.
- **🎬 Motion-Rich UI (v2.0)**: Framer Motion–powered page transitions, staggered list animations, and interactive hover/tap effects throughout.
- **🌙 Immersive Auth Experience**: Animated campus night scene with SVG vehicles, buildings, and stars on the login screen.
- **🎨 Premium Design System**: Glassmorphism cards, gradient buttons with glow effects, dark-first color palette with electric blue accents.
- **🔣 Icon-Driven Navigation**: Lucide-React icon + text sidebar with animated active indicator.

## 🛠️ Tech Stack

### Backend
- **Framework:** Spring Boot 3.3.5 (Java 17)
- **Data Access:** Spring Data JPA, Hibernate 6.5.3
- **Spatial Support:** Hibernate Spatial, JTS Core 1.19.0, Jackson JTS 2.4
- **Security:** Spring Security 3.3.5
- **Build Tool:** Maven

### Frontend (Coride-UI-2.0)
- **Library:** React 18.3.1
- **Tooling:** Vite 5.4.19
- **Styling:** TailwindCSS 3.4.17, PostCSS
- **Animation:** Framer Motion 11.18
- **Icons:** Lucide-React 0.468
- **Maps & Geospatial:** Leaflet.js 1.9.4, React-Leaflet 4.2.1, Turf.js 6.5.0
- **HTTP Client:** Axios 1.9.0

### Database
- **Engine:** PostgreSQL 13+
- **Extension:** PostGIS (with GiST Spatial Indexing)

## 📂 Project Structure Overview

```text
co-ride-backend/
├── Coride-UI/                 # Legacy frontend (v1.0)
├── Coride-UI-2.0/             # New dynamic frontend (v2.0) ← Active
│   ├── src/
│   │   ├── api/               # Axios API service layer (13 endpoints)
│   │   ├── components/
│   │   │   ├── layout/        # AppShell, Sidebar, ProtectedRoute
│   │   │   └── ui/            # RideCard, StatusBadge, StatsCard, EmptyState, etc.
│   │   ├── hooks/             # useTheme (dark/light mode)
│   │   ├── pages/             # Login, Signup, Home, FindRides, OfferRide, MyTrips, Profile
│   │   ├── utils/             # rideMatching.js (Turf.js spatial calculations)
│   │   ├── App.jsx            # Root component with routing
│   │   ├── main.jsx           # React entry point
│   │   └── index.css          # Global design system & animations
│   ├── package.json           # Node dependencies
│   ├── tailwind.config.js     # TailwindCSS with custom design tokens
│   └── vite.config.js         # Vite config with API proxy
├── src/
│   └── main/
│       ├── java/com/coride/co_ride_backend/
│       │   ├── config/        # Jackson, Web, and Security configurations
│       │   ├── controller/    # REST API Endpoints (Users, Rides, Bookings)
│       │   ├── dto/           # Data Transfer Objects (Requests/Responses)
│       │   ├── entity/        # JPA Entities (User, Ride, Booking)
│       │   ├── exception/     # Global exception handling
│       │   ├── repo/          # Spring Data Repositories
│       │   ├── service/       # Business logic (Ride matching, Booking flows)
│       │   └── util/          # Utilities (GeometryUtils for spatial data)
│       └── resources/
│           └── application.properties # Database & Spring Boot configurations
├── pom.xml                    # Maven dependencies and build plugins
└── README.md                  # Project documentation
```

## ⚙️ Environment Setup & Installation

### 1. Database Setup (PostgreSQL + PostGIS)
You need a PostgreSQL database with the PostGIS extension enabled to support spatial queries.

1. Install PostgreSQL (version 13 or higher).
2. Install the PostGIS extension for your PostgreSQL version.
3. Create a new database named `coride`.
4. Run the following SQL command in your `coride` database to enable spatial features:
   ```sql
   CREATE EXTENSION IF NOT EXISTS postgis;
   ```

### 2. Backend Environment Variables
Update the `src/main/resources/application.properties` file with your database credentials:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/coride
spring.datasource.username=your_postgres_username
spring.datasource.password=your_postgres_password

# Hibernate auto-ddl is set to 'update' to automatically sync schemas
spring.jpa.hibernate.ddl-auto=update
```
*(Note: The codebase defaults to username `aditya2` and password `Aditya@123`. Change these as needed for your local setup).*

### 3. Frontend Environment Setup
Navigate to the `Coride-UI-2.0` directory and create a `.env` file based on `.env.example`:
```bash
cd Coride-UI-2.0
cp .env.example .env
```
Ensure your `.env` contains the API base URL:
```env
VITE_API_BASE_URL=/api
```
> **Note:** The Vite dev server proxies `/api` requests to `http://localhost:8080` automatically, so the value should be `/api` (not the full URL).

## 🚀 Running Locally

### Start the Backend
1. Ensure you have Java 17 and Maven installed.
2. From the root directory, run:
   ```bash
   ./mvnw spring-boot:run
   ```
   *(Or `mvn spring-boot:run` if Maven is globally installed)*
3. The backend will start on `http://localhost:8080`.

### Start the Frontend
1. Open a new terminal window and navigate to the UI 2.0 directory:
   ```bash
   cd Coride-UI-2.0
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. The frontend will be accessible at `http://localhost:5173`.

## 📦 Build Instructions

**To build the backend executable JAR:**
```bash
mvn clean package -DskipTests
# The built jar will be located in the target/ directory
```

**To build the frontend for production:**
```bash
cd Coride-UI-2.0
npm run build
# The optimized static files will be generated in the Coride-UI-2.0/dist/ directory
```

## ☁️ Deployment Instructions

1. **Database:** Provision a managed PostgreSQL instance (e.g., AWS RDS, Supabase, ElephantSQL) and ensure PostGIS is enabled. Update `application.properties` with the production URL.
2. **Backend:** Containerize the Spring Boot app using Docker or deploy the generated `.jar` to a service like AWS Elastic Beanstalk, Heroku, or Render.
3. **Frontend:** Deploy the `Coride-UI-2.0/dist` folder to a static hosting provider like Vercel, Netlify, or AWS S3 + CloudFront. Ensure the `VITE_API_BASE_URL` is set to your production backend URL during the build.

## 🔌 API Documentation

Here is an overview of the core REST endpoints available in the system:

### Users (`/api/users`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/` | Register a new user |
| `GET` | `/` | Get a list of all users |
| `GET` | `/{id}` | Get a specific user by ID |
| `GET` | `/{id}/activity` | Retrieve a user's recent activity |
| `GET` | `/{id}/frequent-destinations`| Get frequent destinations for a user |

### Rides (`/api/rides`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/` | Create a new ride (requires driver, start/end points as Long/Lat) |
| `GET` | `/` | Get all available rides |
| `GET` | `/{id}` | Get ride details by ID |

### Bookings (`/api/bookings`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/request` | Passenger requests a ride (requires passengerId, rideId, seats) |
| `PATCH`| `/{id}/accept` | Driver accepts a pending booking (decrements available seats) |
| `PATCH`| `/{id}/reject` | Driver rejects a pending booking |
| `PATCH`| `/{id}/complete` | Mark an accepted booking as completed |
| `GET` | `/passenger/{passengerId}` | Get all bookings made by a specific passenger |
| `GET` | `/ride/{rideId}` | Get all bookings associated with a specific ride |

## 🧪 Testing Instructions

1. **Backend Tests:** 
   Run unit and integration tests using Maven:
   ```bash
   mvn test
   ```
2. **API Verification:**
   You can use tools like Postman or cURL to test the endpoints. Since Hibernate generates tables via `ddl-auto=update`, ensure your database is running before executing API tests.

## 📸 Screenshots

### Login (v2.0) — Animated Campus Scene
The login page features a live animated campus night scene with SVG vehicles, buildings with lit windows, twinkling stars, and a floating moon — alongside a glassmorphism login form with Lucide icon inputs.

### Dashboard (v2.0)
The home dashboard includes a gradient hero with inline search, staggered feature cards with colored icon badges, and an animated ride listing with detail modals.

### Key UI Improvements in v2.0
| Aspect | v1.0 | v2.0 |
|--------|------|------|
| Navigation | Text-only sidebar | Icon + text with animated active indicator |
| Cards | Flat white borders | Glassmorphism with glow shadows |
| Buttons | Solid indigo | Gradient with hover glow effects |
| Transitions | None | Framer Motion stagger, spring, layout |
| Theme | Basic dark mode | Full CSS variable system, dark-first palette |

## 🤝 Team Credits

This project was developed by the following team members:

| Name | Roll Number | Role |
|------|-------------|------|
| **Aditya Pal** | 2301331690007 | Full-Stack Developer |
| **Vishal Kumar** | 2301331690050 | Backend Developer |
| **Nishant Tyagi** | 2301331690027 | Frontend Developer |

## 🔮 Future Improvements

- [ ] **Real-time Notifications:** Implement WebSockets (e.g., STOMP/SockJS) for live booking updates.
- [ ] **Advanced Authentication:** Introduce JWT-based authentication and OAuth2 (Google/GitHub login).
- [ ] **Rating System:** Allow passengers and drivers to rate each other post-ride.
- [ ] **Route Optimization:** Use external routing APIs (e.g., OSRM, Mapbox) for precise ETA calculations.
- [ ] **Dockerization:** Create a `docker-compose.yml` for unified 1-click local setup encompassing the DB, Backend, and Frontend.
- [ ] **Map-Integrated Ride Search:** Overlay floating UI controls on a full-screen Leaflet map for an Uber-like discovery experience.
- [ ] **Push Notifications:** Browser push notifications for booking status changes.

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
