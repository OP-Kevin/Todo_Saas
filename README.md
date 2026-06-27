# 🚀 Todo_SaaS

> Build • Manage • Scale Your Organization's Productivity

<p align="center">

A modern Multi-Tenant SaaS platform built to simplify task management for organizations with secure authentication, role-based access control, subscription management, and a scalable architecture.

</p>

---

## 🌟 Why Todo_SaaS?

Most Todo applications are designed for individuals.

**Todo_SaaS** is different.

It allows multiple organizations to work independently on the same platform while keeping their data completely isolated.

Every organization has its own:

- 👥 Users
- 🛡️ Admins
- 📋 Todos
- 💳 Subscription
- 📊 Dashboard
- 🔐 Secure Authentication

---

## ⚡ Core Features

### 🔐 Authentication

- Secure JWT Authentication
- Email OTP Verification
- Password Recovery
- Protected APIs

### 👤 User Workspace

- Personal Dashboard
- Smart Todo Management
- Search & Filter
- Profile Settings

### 🏢 Organization Management

- Department Isolation
- User Management
- Admin Controls
- Organization Analytics

### 👑 Super Admin Panel

- Platform Overview
- Organization Management
- Plan Management
- System Analytics
- Complete Platform Control

### 💳 SaaS Subscription

- Flexible Plans
- Feature Locking
- Subscription Validation
- Plan Expiration

---

# 🏗 Architecture

```
                Super Admin
                     │
        ┌────────────┴────────────┐
        │                         │
   Organization A           Organization B
        │                         │
   ┌────┴────┐               ┌────┴────┐
   │         │               │         │
 Admin     Users          Admin      Users
   │         │               │         │
 Todos    Dashboard      Todos    Dashboard
```

---

# ⚙ Tech Stack

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- Bcrypt

---

# 📂 Project Structure

```
Todo_SaaS
│
├── frontend
├── backend
└── scripts
```

---

# 🚀 Getting Started

## Clone Repository

```bash
git clone https://github.com/OP-Kevin/Todo_Saas.git
```

Backend

```bash
cd backend
npm install
npm run dev
```

Frontend

```bash
cd frontend
npm install
npm run dev
```

---

# 🔑 Roles

| Role | Permissions |
|------|-------------|
| User | Manage Personal Todos |
| Admin | Manage Organization |
| Super Admin | Manage Entire Platform |

---

# 🔒 Security

- JWT Authentication
- Password Encryption
- Protected Routes
- Role Based Authorization
- Secure Environment Variables

---

# 🚀 Upcoming Features

- AI Task Suggestions
- Calendar Integration
- Razorpay Payments
- Real-time Notifications
- Team Collaboration
- Activity Logs
- Mobile App

---

# 💡 What Makes This Project Different?

✅ Multi-Tenant SaaS Architecture

✅ Role-Based Access Control

✅ Scalable Backend

✅ Modern Dashboard

✅ Secure Authentication

✅ Subscription Ready

✅ Production Friendly Folder Structure

---

# 📸 Preview

| Login | Dashboard | Todos |
|--------|-----------|-------|
| Add Screenshot | Add Screenshot | Add Screenshot |

---

# 🤝 Contributing

Pull Requests are welcome.

If you'd like to improve the project, feel free to fork the repository and submit a PR.

---

# 👨‍💻 Developer

### Kevin Prajapati

Backend • Frontend • SaaS Architecture

GitHub:
https://github.com/OP-Kevin

---

<p align="center">

⭐ If this project helped you, consider giving it a Star.

Made with ❤️ in India

</p>
