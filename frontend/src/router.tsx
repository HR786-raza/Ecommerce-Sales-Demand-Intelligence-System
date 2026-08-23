import { createBrowserRouter } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'

// Page Components
import { Overview } from './pages/Overview'
import { Sales } from './pages/Sales'
import { Products } from './pages/Products'
import { Customers } from './pages/Customers'
import { Regions } from './pages/Regions'
import { Forecasting } from './pages/Forecasting'
import { DemandForecast } from './pages/DemandForecast'
import { Inventory } from './pages/Inventory'
import { Discounts } from './pages/Discounts'
import { Seasonality } from './pages/Seasonality'
import { NotFound } from './pages/NotFound'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      {
        index: true,
        element: <Overview />,
      },
      {
        path: 'sales',
        element: <Sales />,
      },
      {
        path: 'products',
        element: <Products />,
      },
      {
        path: 'customers',
        element: <Customers />,
      },
      {
        path: 'regions',
        element: <Regions />,
      },
      {
        path: 'forecasting',
        element: <Forecasting />,
      },
      {
        path: 'demand',
        element: <DemandForecast />,
      },
      {
        path: 'inventory',
        element: <Inventory />,
      },
      {
        path: 'discounts',
        element: <Discounts />,
      },
      {
        path: 'seasonality',
        element: <Seasonality />,
      },
      {
        path: '*',
        element: <NotFound />,
      },
    ],
  },
])
