# JHAVEN Ecommerce

**A modern product discovery and price comparison platform with an AI-powered shopping assistant.**

JHAVEN Ecommerce is a full-stack ecommerce platform designed to help customers discover products, compare prices from different stores, explore product details, manage shopping lists, and find relevant deals in one place.

The project combines a Next.js frontend, FastAPI backend, and PostgreSQL database. It is being developed with a focus on a clean user experience, scalable architecture, and future ecommerce automation.

----

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Database Setup](#database-setup)
- [API Reference](#api-reference)
- [Current Implementation Status](#current-implementation-status)
- [Development Roadmap](#development-roadmap)
- [Security](#security)
- [Contributing](#contributing)
- [License](#license)

---

## Project Overview

Online shoppers often need to visit multiple websites to compare product prices, check availability, and find the best deals.

JHAVEN aims to simplify this process by bringing product discovery, store offers, price comparison, and shopping tools into a single platform.

### Main Goals

- Provide a user-friendly shopping experience.
- Make product and store-offer comparisons easier.
- Maintain a centralized product catalog.
- Provide an AI-powered shopping assistant.
- Support customer accounts and shopping data.
- Build a foundation for future dropshipping and ecommerce automation.

---

## Key Features

### Product Catalog
- Centralized product catalog backed by PostgreSQL.
- Product categories and subcategories.
- Product descriptions, specifications, features, and images.
- Product ratings and review-count fields.
- Featured, trending, best-selling, and new-arrival product flags.
- Product search and filtering.
- Product detail pages.

### Price Comparison
- Display multiple store offers for products.
- Compare available prices.
- Identify the lowest available listed offer.
- View store deals through offer links.

### Shopping Experience
- Add products to cart.
- Update product quantities.
- Remove products from cart.
- Wishlist functionality.
- Product comparison list.
- Checkout interface.
- Responsive navigation and product browsing.

### AI Shopping Assistant
- AI assistant interface.
- Catalog-aware product recommendations.
- Product and category information in assistant responses.
- Foundation for future intelligent shopping recommendations.

### Customer Accounts
- User registration.
- User login.
- JWT-based authentication.
- Customer profile endpoints.
- Password-change functionality.
- Email verification and password-reset endpoint foundations.

### Backend and Database
- FastAPI REST API.
- PostgreSQL database hosted on Neon.
- SQLAlchemy asynchronous database operations.
- Alembic database migrations.
- Product and category management.
- Customer address management.
- Cart API for authenticated users.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 16, React 19 |
| Language | TypeScript, Python |
| Styling | Tailwind CSS |
| Backend | FastAPI |
| Database | PostgreSQL (Neon) |
| ORM | SQLAlchemy |
| Migrations | Alembic |
| Validation | Pydantic |
| Authentication | JWT |
| Database Driver | asyncpg |
| Package Manager | npm |
| Version Control | Git and GitHub |
| Development Environment | GitHub Codespaces |

---

## Project Architecture

JHAVEN follows a separated frontend and backend architecture.

```mermaid
flowchart TD
    A[Customer] --> B[Next.js Frontend]
    B --> C[Catalog Provider]
    B --> D[Shopping Interface]
    B --> E[AI Shopping Assistant]
    B --> F[FastAPI REST API]
    F --> G[Authentication]
    F --> H[Product and Category APIs]
    F --> I[Cart and Address APIs]
    G --> J[SQLAlchemy]
    H --> J
    I --> J
    J --> K[(Neon PostgreSQL)]
```

### Frontend

The frontend is responsible for:
- Rendering the user interface.
- Displaying products and categories.
- Managing shopping interactions.
- Communicating with the backend API.
- Providing catalog-aware assistant functionality.

### Backend

The backend is responsible for:
- Authentication and authorization.
- Product and category management.
- Customer addresses.
- Shopping cart API.
- Database operations and validation.

### Database

Neon PostgreSQL stores application data, including:
- Users and sessions.
- Products and categories.
- Customer addresses.
- Shopping carts and cart items.
- Authentication-related tokens.

---

## Project Structure

```text
JHAVEN-Ecommerce/
│
├── frontend/
│   ├── app/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── compare/
│   │   ├── product/
│   │   ├── products/
│   │   ├── wishlist/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │   ├── assistant/
│   │   ├── layout/
│   │   ├── product/
│   │   └── providers/
│   │
│   ├── data/
│   │   └── products.ts
│   │
│   ├── lib/
│   │   ├── api.ts
│   │   ├── product-mapper.ts
│   │   └── types.ts
│   │
│   ├── services/
│   │   └── aiService.ts
│   │
│   ├── public/
│   ├── package.json
│   └── .env.local
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/
│   │   │       └── endpoints/
│   │   │           ├── addresses.py
│   │   │           ├── auth.py
│   │   │           ├── cart.py
│   │   │           ├── categories.py
│   │   │           └── products.py
│   │   │
│   │   ├── core/
│   │   ├── data/
│   │   │   └── demo_catalog.json
│   │   ├── db/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   │
│   ├── alembic/
│   ├── scripts/
│   │   └── seed_demo_products.py
│   ├── requirements.txt
│   ├── alembic.ini
│   └── .env
│
└── README.md
```

*The structure above highlights the main application directories; additional configuration and support files may exist.*

---

## Getting Started

### Prerequisites

Install the following before running the project:

- Node.js and npm.
- Python 3.14 or a compatible Python version supported by the backend dependencies.
- PostgreSQL database or a Neon PostgreSQL account.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/JawwadIrshad/JHAVEN-Ecommerce.git
cd JHAVEN-Ecommerce
```

### 2. Configure the Backend

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it.

**Linux / macOS / GitHub Codespaces:**

```bash
source .venv/bin/activate
```

**Windows PowerShell:**

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create the backend environment file:

```bash
cp .env.example .env
```

If an example environment file is not present, create `.env` manually using the configuration required by `app/core/config.py`.

### 3. Configure the Frontend

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create the frontend environment file:

```bash
touch .env.local
```

Add the backend API URL:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

For GitHub Codespaces, replace the URL with the forwarded backend port URL.

### 4. Run Database Migrations

From the backend directory:

```bash
cd backend
source .venv/bin/activate
alembic upgrade head
```

Make sure the backend `.env` contains the correct dedicated PostgreSQL connection string before running migrations.

### 5. Seed Demo Products

The repository includes a demo catalog containing 16 products and 12 categories.

Run:

```bash
python scripts/seed_demo_products.py
```

The seeder checks existing product identifiers before inserting records. It is designed to avoid overwriting existing database products.

### 6. Start the Backend

From the backend directory:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend API:

```text
http://localhost:8000
```

API documentation:

```text
http://localhost:8000/docs
```

### 7. Start the Frontend

From the frontend directory:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## Environment Configuration

### Frontend: `frontend/.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

For Codespaces, use the forwarded backend port URL instead.

### Backend: `backend/.env`

The backend environment must contain the database connection string and the security/configuration values required by the application settings.

Example placeholders:

```env
DATABASE_URL=your_dedicated_postgresql_connection_string
SECRET_KEY=your_secure_random_secret
```

Use the exact environment variable names defined in `backend/app/core/config.py`. Other settings may also be required.

**Important:**
- Never commit `.env` or `.env.local`.
- Never publish database credentials, API keys, or JWT secrets.
- Use a dedicated JHAVEN database.
- Do not reuse credentials from unrelated projects.

---

## Database Setup

JHAVEN uses PostgreSQL through Neon.

The current database contains:

| Data | Current Count |
|---|---:|
| Demo products | 16 |
| Categories | 12 |
| Total products | 17 |

The total product count includes one pre-existing database product in addition to the 16 seeded demo products.

### Database Models

The implemented backend models include:

- User
- UserSession
- Product
- Category
- Address
- ShoppingCart
- CartItem
- EmailVerificationToken
- PasswordResetToken

Database schema changes are managed through Alembic.

Run migrations:

```bash
alembic upgrade head
```

Check the current migration:

```bash
alembic current
```

---

## API Reference

The backend API uses the `/api/v1` prefix.

### Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend health |

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/register` | Register a customer |
| POST | `/api/v1/auth/login` | Authenticate a customer |
| GET | `/api/v1/auth/me` | Get current customer |
| PATCH | `/api/v1/auth/me` | Update customer profile |
| POST | `/api/v1/auth/change-password` | Change password |

Additional email-verification and password-reset endpoints are implemented in the authentication module.

### Products

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/products/` | List products |
| GET | `/api/v1/products/{product_id}` | Get product details |
| POST | `/api/v1/products/` | Create product |
| PATCH | `/api/v1/products/{product_id}` | Update product |
| DELETE | `/api/v1/products/{product_id}` | Delete product |

### Categories

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/categories/` | List categories |
| GET | `/api/v1/categories/{category_id}` | Get category |
| POST | `/api/v1/categories/` | Create category |
| PATCH | `/api/v1/categories/{category_id}` | Update category |
| DELETE | `/api/v1/categories/{category_id}` | Delete category |

### Shopping Cart

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/cart/` | Get customer cart |
| POST | `/api/v1/cart/items` | Add cart item |
| PATCH | `/api/v1/cart/items/{item_id}` | Update item quantity |
| DELETE | `/api/v1/cart/items/{item_id}` | Remove cart item |
| DELETE | `/api/v1/cart/` | Clear cart |

### Customer Addresses

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/addresses` | List customer addresses |
| POST | `/api/v1/addresses` | Create address |
| GET | `/api/v1/addresses/{address_id}` | Get address |
| PATCH | `/api/v1/addresses/{address_id}` | Update address |
| DELETE | `/api/v1/addresses/{address_id}` | Delete address |
| POST | `/api/v1/addresses/{address_id}/default` | Set default address |

For complete request schemas and responses, run the backend and visit `/docs`.

---

## Current Implementation Status

JHAVEN is actively under development. The following table distinguishes implemented functionality from work that remains.

| Module | Status |
|---|---|
| Next.js frontend | Implemented |
| Responsive product browsing | Implemented |
| Product details | Implemented |
| Backend product catalog | Implemented |
| Category API | Implemented |
| Neon PostgreSQL connection | Implemented |
| Alembic migrations | Implemented |
| Demo catalog seeding | Implemented |
| Catalog API integration | Implemented |
| AI assistant catalog integration | Implemented |
| Customer registration and login API | Implemented |
| JWT authentication backend | Implemented |
| Customer address API | Implemented |
| Cart API | Implemented |
| Frontend cart | Implemented with local storage |
| Frontend wishlist | Implemented with local storage |
| Frontend compare list | Implemented with local storage |
| Frontend authentication integration | Pending |
| Persistent frontend cart synchronization | Pending |
| Persistent wishlist API | Planned |
| Persistent compare API | Planned |
| Orders and order items | Planned |
| Checkout and order processing | Planned |
| Payment gateway | Planned |
| Admin dashboard | Planned |
| Email delivery integration | Pending |
| Automated backend/frontend tests | Pending |
| Production deployment | Pending |

---

## Development Roadmap

### Phase 1 — Core Platform
- [x] Frontend foundation.
- [x] Backend foundation.
- [x] PostgreSQL database connection.
- [x] Product and category APIs.
- [x] Demo catalog migration and seeding.
- [x] Frontend catalog integration.

### Phase 2 — Customer Experience
- [x] Product search and browsing.
- [x] Product details.
- [x] Shopping cart interface.
- [x] Wishlist interface.
- [x] Compare products interface.
- [x] AI shopping assistant integration.
- [ ] Complete customer authentication integration.
- [ ] Synchronize guest and authenticated carts.
- [ ] Persistent wishlist and compare functionality.

### Phase 3 — Ecommerce Operations
- [ ] Order and order-item management.
- [ ] Checkout and order processing.
- [ ] Payment gateway integration.
- [ ] Order history.
- [ ] Customer notifications.
- [ ] Email verification and password-reset delivery.

### Phase 4 — Administration and Automation
- [ ] Admin dashboard.
- [ ] Product and inventory management.
- [ ] Store and offer management.
- [ ] Automated product data collection.
- [ ] Product price monitoring.
- [ ] Dropshipping integrations.
- [ ] AI-assisted product recommendations.

### Phase 5 — Production Readiness
- [ ] Backend and frontend automated testing.
- [ ] Security hardening.
- [ ] Logging and monitoring.
- [ ] Performance optimization.
- [ ] Production deployment.
- [ ] Documentation improvements.

---

## Security

Security considerations for the project include:

- Password hashing.
- JWT-based authentication.
- Protected customer endpoints.
- Environment-based configuration.
- Database credentials kept outside source control.
- Input validation using Pydantic.
- Cross-origin request configuration.

Further security testing and production hardening are part of the development roadmap.

---

## Contributing

Contributions and suggestions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test your changes.
5. Submit a pull request with a clear description.

For major changes, open an issue first to discuss the proposed implementation.

---

## License

No license has been specified yet. All rights and reuse permissions should be considered reserved until a license is added to the repository.

---

## Project Information

**Project:** JHAVEN Ecommerce  
**Repository:** [GitHub - JHAVEN Ecommerce](https://github.com/JawwadIrshad/JHAVEN-Ecommerce)  
**Backend:** FastAPI  
**Frontend:** Next.js  
**Database:** Neon PostgreSQL  
**Development Environment:** GitHub Codespaces

**Built to make online product discovery and price comparison simpler.**
