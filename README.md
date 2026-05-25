# WareFlow WMS 📦

> A modern, responsive, and multilingual Warehouse Management System (WMS) built with Vue 3, Vite, and Vuetify.

![WareFlow Preview](https://via.placeholder.com/1200x600.png?text=WareFlow+WMS+-+Modern+Warehouse+Management)

WareFlow is a comprehensive dashboard designed to streamline supply chain logistics, inventory tracking, supplier management, and order fulfillment. Designed with a premium UI, it supports both Dark/Light modes and provides seamless localization (English/Arabic) with built-in Right-to-Left (RTL) formatting.

## ✨ Features

- **📊 Interactive Dashboard:** Visualizes KPIs, pending orders, and inventory value using Chart.js.
- **🌍 Internationalization (i18n):** Native support for English (LTR) and Arabic (RTL), easily extensible to other languages.
- **🎨 Dynamic Theming:** Switch between an elegant Dark mode and Light mode on the fly, with customizable accent colors.
- **📦 Inventory & Warehouses:** Track stock levels, low-stock alerts, and multi-warehouse capabilities.
- **🚚 Orders & Transfers:** Manage Purchase Orders, Sales Orders, and internal warehouse transfers.
- **🤝 Supplier Management:** Keep track of vendors, ratings, and contact information.
- **📱 Responsive UI:** Fully mobile-responsive layout built heavily on Vuetify 3 components.

## 🛠️ Tech Stack

- **Framework:** [Vue 3](https://vuejs.org/) (Composition API)
- **Build Tool:** [Vite](https://vitejs.dev/)
- **UI Library:** [Vuetify 3](https://vuetifyjs.com/)
- **State Management:** [Pinia](https://pinia.vuejs.org/) + Persistent State
- **Localization:** [Vue I18n](https://kazupon.github.io/vue-i18n/)
- **Routing:** [Vue Router 4](https://router.vuejs.org/)
- **Charts:** Chart.js / vue-chartjs

## 🚀 Getting Started

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) (v16+) and `npm` installed.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/wareflow-wms.git
   cd wareflow-wms
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Setup:**
   Copy the example environment file and configure it:
   ```bash
   cp .env .env.local
   ```
   *(Update `.env.local` with your local backend API URLs if necessary).*

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5173`.

### Building for Production

To build the app for production, run:
```bash
npm run build
```
This generates an optimized and minified bundle in the `dist` directory, ready to be deployed to your hosting provider.

## 📂 Project Structure

```
wareflow-wms/
├── src/
│   ├── assets/       # Global CSS and images
│   ├── components/   # Reusable Vue components (Charts, Tables, etc.)
│   ├── layouts/      # Dashboard and Auth layouts
│   ├── locales/      # Translation files (en.json, ar.json)
│   ├── pages/        # Route views (Dashboard, Settings, Inventory, etc.)
│   ├── plugins/      # Vuetify, i18n, and other plugin configs
│   ├── router/       # Vue Router configuration
│   ├── stores/       # Pinia state stores (auth, theme, lang, inventory, etc.)
│   ├── App.vue       # Root component
│   └── main.js       # App entry point
├── public/           # Static assets
├── .env              # Environment variables
└── vite.config.js    # Vite configuration
```

#login data 
set this object in local storage 
[
    {
        "id": 1,
        "name": " [name]",
        "email": "[EMAIL_ADDRESS]",
        "password": "[PASSWORD]",
        "role": "admin",
        "active": true,
        "createdAt": "2026-05-19T10:00:00Z"
    }
   
]


