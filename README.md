# Energy Dashboard

A React-based web application for monitoring energy consumption and building performance data.

## Features

### Dashboard Widgets

- **Building Locations Map**: Interactive map showing building locations with energy consumption indicators
- **Energy Source Breakdown**: Pie charts displaying renewable vs non-renewable energy sources
- **Monthly Energy Consumption**: Bar charts showing monthly aggregated energy consumption
- **Daily Energy Consumption**: Bar charts showing daily energy consumption for selected months
- **15-Minute Energy Consumption**: Detailed line charts showing energy consumption at 15-minute intervals

### Interactive Features

- Filter data by year (2021-2023)
- Click on buildings in the map to filter all charts for that specific building
- Click on monthly bars to filter daily charts for that month
- Click on daily bars to filter 15-minute charts for that day
- Responsive design that works on desktop and mobile devices

### User Profile

- Basic user profile page displaying first name, last name, email, and avatar
- Avatar shows user initials in a circular design

## Technology Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Maps**: Leaflet with React-Leaflet
- **Database**: SQLite with Prisma ORM
- **Data Processing**: Day.js for date handling

## Setup Instructions

1. **Install Dependencies**

   ```bash
   npm install
   ```

2. **Database Setup**

   ```bash
   npx prisma generate
   npx prisma db push
   ```

3. **Environment Variables**
   Create a `.env` file with:

   ```
   DATABASE_URL="file:./dev.db"
   ```

4. **Run Development Server**

   ```bash
   npm run dev
   ```

5. **Access the Application**
   Open [http://localhost:3000](http://localhost:3000) in your browser

## API Endpoints

- `GET /api/buildings` - Get building metadata with annual energy consumption
- `GET /api/consumption` - Get energy consumption data (monthly, daily, 15-minute)
- `GET /api/energy-breakdown` - Get energy source breakdown data

## Data Model

The application uses three main datasets:

1. **Building Metadata** - Location, area, and building information
2. **Smart Meter Data** - 15-minute interval energy consumption readings
3. **Energy Source Breakdown** - Hourly energy source distribution

## Architecture

- **Components**: Modular React components for each chart type
- **API Routes**: Server-side data processing and aggregation
- **Database**: Prisma ORM with SQLite for data storage
- **State Management**: React hooks for local state management
- **Responsive Design**: Mobile-first approach with Tailwind CSS
