# SellerOps Frontend

Modern React dashboard for Amazon seller data visualization and management.

## Features

- 📊 **Dashboard**: Real-time sales analytics and KPIs
- 📦 **Orders**: Browse, search, and filter Amazon orders
- 🏷️ **Products**: Manage inventory with low-stock alerts
- 📈 **Analytics**: Sales trends, order metrics, and top products
- 🔄 **Real-time Sync**: Sync Amazon data on demand

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Backend running on `localhost:3000`

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The frontend will be available at `http://localhost:3001`

### Build

```bash
npm run build
```

## API Integration

The frontend communicates with the backend API at:
- **Base URL**: `http://localhost:3000/api`

Endpoints used:
- `GET /api/accounts/:accountId/dashboard` - Dashboard stats
- `GET /api/accounts/:accountId/orders` - Orders list
- `GET /api/accounts/:accountId/products` - Products list
- `GET /api/accounts/:accountId/analytics/*` - Analytics data
- `POST /api/amazon/sync/:accountId` - Sync Amazon data

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Recharts** - Data visualization
- **Zustand** - State management
- **Axios** - API client
- **Vite** - Build tool

## Environment Variables

Create a `.env` file:

```
VITE_API_URL=http://localhost:3000
VITE_APP_NAME=SellerOps
```

## Project Structure

```
src/
├── components/        # React components
├── services/         # API integration
├── store/           # State management
├── App.tsx          # Main app component
├── main.tsx         # Entry point
└── index.css        # Global styles
```

## License

MIT
