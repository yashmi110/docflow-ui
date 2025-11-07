# Docflow UI

A modern React + TypeScript web application for document management built with Vite, Tailwind CSS, and shadcn/ui.

## Features

- 🔐 **Authentication** - JWT-based auth with role management (ADMIN, FINANCE, MANAGER, EMPLOYEE, VENDOR, CLIENT)
- 📄 **Invoice Management** - Handle both payable (IN) and receivable (OUT) invoices
- 💰 **Expense Claims** - Employee expense claim submission and approval workflow
- 💳 **Reimbursements** - Process approved expense claims for payment
- 📎 **File Attachments** - Upload and manage supporting documents
- 📊 **Audit Trail** - Complete history of document state changes
- 🌓 **Dark Mode** - Beautiful teal/indigo theme with dark mode support
- 📱 **Responsive** - Mobile-friendly design

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **React Router v6** - Client-side routing
- **TailwindCSS** - Utility-first CSS framework
- **shadcn/ui** - High-quality React components
- **Radix UI** - Accessible component primitives
- **TanStack Query** - Server state management
- **Axios** - HTTP client with interceptors
- **Zod** - Schema validation
- **React Hook Form** - Form management
- **Day.js** - Date manipulation
- **Sonner** - Toast notifications
- **Lucide React** - Icon library

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend API running on `http://localhost:8080`

### Installation

1. **Navigate to the project directory:**
   ```bash
   cd docflow-ui
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   
   Copy `.env.example` to `.env` (already done):
   ```bash
   VITE_API_BASE_URL=http://localhost:8080
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   
   Navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
docflow-ui/
├── src/
│   ├── components/
│   │   ├── layout/          # Layout components (Navbar, Sidebar)
│   │   └── ui/              # shadcn/ui components
│   ├── contexts/            # React contexts (Auth, Theme)
│   ├── lib/                 # Utilities and configurations
│   │   ├── api-client.ts    # Axios instance with interceptors
│   │   ├── query-client.ts  # React Query configuration
│   │   └── utils.ts         # Helper functions
│   ├── pages/               # Page components
│   │   ├── LoginPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── InvoicesInPage.tsx
│   │   ├── InvoicesOutPage.tsx
│   │   ├── ExpenseClaimsPage.tsx
│   │   └── ReimbursementsPage.tsx
│   ├── services/            # API service layers
│   │   ├── auth.service.ts
│   │   ├── invoice-in.service.ts
│   │   ├── invoice-out.service.ts
│   │   ├── expense-claim.service.ts
│   │   ├── reimbursement.service.ts
│   │   ├── file.service.ts
│   │   └── audit.service.ts
│   ├── types/               # TypeScript type definitions
│   │   └── index.ts
│   ├── App.tsx              # Main app component with routing
│   ├── main.tsx             # App entry point
│   └── index.css            # Global styles with Tailwind
├── .env                     # Environment variables
├── index.html               # HTML template
├── package.json             # Dependencies and scripts
├── tailwind.config.js       # Tailwind configuration
├── tsconfig.json            # TypeScript configuration
└── vite.config.ts           # Vite configuration
```

## Authentication

### Test Credentials

All test users have the password: `Password@123`

| Email | Role | Description |
|-------|------|-------------|
| admin@docflow.com | ADMIN | System administrator |
| finance1@docflow.com | FINANCE | Finance manager |
| manager1@docflow.com | MANAGER | Department manager |
| employee1@docflow.com | EMPLOYEE | Regular employee |

### JWT Token Handling

- Tokens are stored in `localStorage` and memory
- Automatically attached to all API requests via Axios interceptors
- Auto-redirect to login on 401 Unauthorized responses
- Token expiration: 24 hours

## API Integration

The app connects to the backend API at `http://localhost:8080` (configurable via `.env`).

### Key Endpoints

- **Auth**: `/api/auth/login`, `/api/auth/signup`
- **Invoices IN**: `/api/invoices/in/*`
- **Invoices OUT**: `/api/invoices/out/*`
- **Expense Claims**: `/api/claims/*`
- **Reimbursements**: `/api/reimbursements/*`
- **Files**: `/api/docs/{docId}/files/*`
- **Audit Logs**: `/api/audit-logs/document/{docId}`

See `docs/` folder in the parent directory for complete API documentation.

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Code Style

- Use TypeScript for type safety
- Follow React best practices and hooks patterns
- Use Tailwind utility classes for styling
- Leverage shadcn/ui components for consistency
- Keep components small and focused
- Use React Query for server state
- Use Context API for global client state

## Theme Customization

The app uses a teal/indigo color palette defined in `src/index.css`. To customize:

1. Edit CSS variables in `:root` and `.dark` selectors
2. Update `tailwind.config.js` for additional customization
3. Theme automatically persists to localStorage

## Troubleshooting

### Port Already in Use

If port 5173 is in use, Vite will automatically try the next available port.

### API Connection Issues

1. Ensure backend is running on `http://localhost:8080`
2. Check `.env` file for correct `VITE_API_BASE_URL`
3. Verify CORS is enabled on the backend

### Build Errors

1. Clear node_modules: `rm -rf node_modules && npm install`
2. Clear Vite cache: `rm -rf node_modules/.vite`
3. Ensure Node.js version is 18+

## License

This project is part of the Docflow document management system.

## Support

For issues or questions, refer to the main project documentation in the `docs/` folder.
