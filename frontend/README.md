# Commercial Project Management System - Frontend

Modern React + TypeScript frontend application with top-notch UX/UI design.

## 🎨 Technology Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite 5
- **Styling**: Tailwind CSS + shadcn/ui components
- **State Management**: 
  - Zustand (global state)
  - React Query (server state)
- **Form Management**: React Hook Form + Zod validation
- **Routing**: React Router DOM v6
- **HTTP Client**: Axios
- **UI Components**: Radix UI + Custom shadcn/ui
- **Icons**: Lucide React
- **Notifications**: Sonner

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── ui/                 # Reusable UI components (shadcn/ui)
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── table.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── label.tsx
│   │   │   └── select.tsx
│   │   └── layout/             # Layout components
│   │       ├── Layout.tsx
│   │       ├── Sidebar.tsx
│   │       └── Header.tsx
│   ├── pages/                  # Page components
│   │   ├── Login.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Projects.tsx
│   │   ├── RABills.tsx
│   │   ├── GSTEntries.tsx
│   │   └── Reports.tsx
│   ├── lib/                    # Utilities
│   │   ├── api.ts              # Axios configuration
│   │   └── utils.ts            # Helper functions
│   ├── store/                  # State management
│   │   └── authStore.ts        # Authentication store
│   ├── types/                  # TypeScript types
│   │   └── index.ts
│   ├── App.tsx                 # Main app component
│   ├── main.tsx                # Entry point
│   └── index.css               # Global styles
├── index.html
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── postcss.config.js
└── vite.config.ts
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Backend API running on `http://localhost:8000`

### Installation

```bash
cd frontend
npm install
```

### Environment Setup

Create `.env` file:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

### Development

```bash
npm run dev
```

Application will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

Build output will be in `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

## 📱 Features

### 1. **Authentication**
- Secure JWT-based authentication
- Protected routes
- Persistent login state (localStorage)
- Auto-redirect on token expiration

### 2. **Dashboard**
- Real-time statistics
- Key performance indicators (KPIs)
- Quick actions
- System health status

### 3. **Projects Management**
- CRUD operations
- Project master data
- Contract details
- GST configuration
- Status tracking
- Responsive table with actions

### 4. **RA Bills (Running Account Billing)**
- Create bills with auto-calculations
- Backend-powered GST calculations
- Retention calculations
- Payment tracking
- Record payments
- Payment history
- Status badges (Pending, Partial, Paid)

### 5. **GST Entries**
- Input/Output GST tracking
- Invoice management
- Auto GST calculation (CGST/SGST/IGST)
- Interstate vs Intrastate handling
- Party details

### 6. **Reports & Analytics**
- GST Summary (Input vs Output)
- Net GST Liability
- Project-wise financial summary
- Outstanding bills report
- Export capabilities (planned)

## 🎨 UI/UX Features

### Design System
- **Color Scheme**: Professional blue theme
- **Typography**: Clean, modern fonts
- **Spacing**: Consistent 4px/8px grid
- **Shadows**: Subtle elevation system
- **Animations**: Smooth transitions

### Components
- **Buttons**: Multiple variants (default, outline, ghost, destructive)
- **Inputs**: Consistent form controls with validation
- **Cards**: Clean containers with headers
- **Dialogs**: Modal forms for CRUD operations
- **Tables**: Responsive data tables with actions
- **Badges**: Status indicators
- **Toast Notifications**: Success/error feedback

### Responsive Design
- Mobile-first approach
- Breakpoints: sm, md, lg, xl, 2xl
- Sidebar collapses on mobile (planned)
- Touch-friendly buttons and inputs

## 🔧 Key Implementation Details

### Form Validation
Using Zod + React Hook Form:

```typescript
const projectSchema = z.object({
  project_code: z.string().min(3),
  project_name: z.string().min(3),
  contract_value: z.string().optional(),
  // ... more fields
})

const { register, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(projectSchema)
})
```

### API Integration
Axios with interceptors:

```typescript
// Auto-attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auto-logout on 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)
```

### State Management

**Zustand** for auth state:
```typescript
const useAuthStore = create(persist(
  (set) => ({
    user: null,
    token: null,
    isAuthenticated: false,
    login: (token, user) => set({ token, user, isAuthenticated: true }),
    logout: () => set({ token: null, user: null, isAuthenticated: false }),
  }),
  { name: 'auth-storage' }
))
```

**React Query** for server state:
```typescript
const { data, isLoading } = useQuery({
  queryKey: ['projects'],
  queryFn: async () => {
    const response = await api.get('/projects/')
    return response.data
  },
})
```

### Auto-Calculations
Backend performs all calculations, frontend displays:
- Retention amount
- Amount before GST
- CGST/SGST/IGST amounts
- Total GST
- Net payable

## 🎯 Best Practices

1. **Type Safety**: Full TypeScript coverage
2. **Component Reusability**: DRY principle
3. **Error Handling**: Try-catch with user-friendly messages
4. **Loading States**: Skeleton screens and spinners
5. **Validation**: Client-side + server-side
6. **Accessibility**: Semantic HTML, ARIA labels
7. **Performance**: React Query caching, lazy loading
8. **Code Organization**: Feature-based structure

## 🔐 Security Features

- JWT token authentication
- Protected routes
- Auto logout on token expiration
- XSS protection (React default)
- CSRF protection (planned)
- Input sanitization
- Secure password handling

## 📊 Performance Optimizations

- Vite for fast builds
- React Query for caching
- Lazy loading (planned)
- Code splitting (planned)
- Image optimization (planned)
- Bundle size optimization

## 🧪 Testing (Planned)

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Coverage
npm run test:coverage
```

## 🚢 Deployment

### Using Vercel/Netlify

```bash
npm run build
# Deploy dist/ directory
```

### Using Docker

```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Environment Variables for Production

```env
VITE_API_URL=https://your-api-domain.com/api/v1
```

## 📚 Component Library

All UI components follow shadcn/ui patterns:
- Composable and customizable
- Accessible by default (Radix UI)
- Styled with Tailwind CSS
- Consistent design language

## 🎓 Development Guidelines

1. **Component Creation**: Use functional components with TypeScript
2. **Styling**: Use Tailwind utility classes
3. **State**: Use React Query for server state, Zustand for global client state
4. **Forms**: Use React Hook Form + Zod
5. **API Calls**: Use api.ts axios instance
6. **Types**: Define types in `types/index.ts`
7. **Utils**: Add helpers to `lib/utils.ts`

## 📝 Todo / Future Enhancements

- [ ] Dark mode toggle
- [ ] Advanced filtering and sorting
- [ ] Export to Excel/PDF
- [ ] Print-friendly views
- [ ] Charts and graphs (Recharts)
- [ ] Real-time notifications (WebSocket)
- [ ] File upload support
- [ ] Advanced search
- [ ] User management page
- [ ] Audit logs
- [ ] Multi-language support (i18n)
- [ ] Progressive Web App (PWA)

## 🤝 Contributing

1. Follow existing code style
2. Write TypeScript (strict mode)
3. Use Tailwind for styling
4. Add proper types
5. Test your changes
6. Update documentation

## 📄 License

Commercial Project - All Rights Reserved

## 👥 Support

For issues or questions, contact the development team.

