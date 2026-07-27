# PromptVault — AI Resource Platform

Nền tảng chia sẻ và bán sản phẩm số AI: Chatbot, Workflow, Prompt, Công cụ AI.

## Tech Stack

### Backend
- Java 24 + Spring Boot 3.5
- Spring Security + JWT
- Spring Data JPA + Hibernate
- Flyway Migration
- MySQL 8+
- MapStruct + Lombok

### Frontend
- Next.js 15+ (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui
- TanStack Query
- Zustand
- React Hook Form + Zod
- Axios

## Project Structure

```
promptvault/
├── backend/          # Spring Boot API
├── frontend/         # Next.js App
├── docs/             # Documentation
└── README.md
```

## Getting Started

### Prerequisites
- Java 24
- Node.js 20+
- MySQL 8+
- Maven 3.9+

### Backend
```bash
cd backend
mvn clean install
mvn spring-boot:run
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

### Backend
```
DB_PASSWORD=your_db_password
JWT_SECRET=your_jwt_secret
```

### Frontend
```
NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
```
