
# 🎓 Scholarship Management Backend

This is the backend for a MERN-based Scholarship Management application, built using **Express.js** and **MongoDB**. It features user authentication, role-based access control, scholarship CRUD operations, application tracking, feedback, and payment via Stripe.

---

## 🚀 Tech Stack

- **Express.js** – Web framework  
- **MongoDB** – NoSQL database  
- **Firebase Admin SDK** – Auth integration  
- **Stripe** – Payment handling  
- **dotenv** – Environment config  
- **chalk** – CLI text styling  
- **morgan** – Request logger  
- **cors** – Cross-origin resource sharing  

---

## 📦 Installed Packages

```json
"dependencies": {
  "chalk": "^4.1.2",
  "cors": "^2.8.5",
  "dotenv": "^16.5.0",
  "express": "^5.1.0",
  "firebase-admin": "^13.4.0",
  "mongodb": "^6.16.0",
  "morgan": "^1.10.0",
  "nodemon": "^3.1.10",
  "stripe": "^18.3.0"
}
```

---

## 📁 Project Structure

```
📦 project-root
├── config/
│   └── MongoDB.js
├── middlewares/
│   ├── AuthMiddleware.js
│   ├── modMin.js
│   └── verifyAdmin.js
├── routes/
│   ├── modmin.js          # Shared routes for Moderator & Admin
│   └── adminRoutes.js     # Admin-only routes
├── .env
├── index.js
└── package.json
```

---

## 🔐 Authentication & Roles

- Firebase Admin SDK is used to verify tokens.  
- Role-based access control middleware:  
  - `modMin` for Moderator and Admin  
  - `verifyAdmin` for Admin only  

---

## 📚 Available Routes

### 👨‍💼 Moderator + Admin (`/modmin`)

- `GET /get-feedback/:id` — Get feedback for an application  
- `POST /add-feedback` — Add feedback to an application  
- `PUT /change-application-status` — Update application status  

**Scholarships Management**  
- `POST /add-scholarship` — Add a new scholarship  
- `PUT /edit-scholarship/:id` — Update scholarship details  
- `DELETE /delete-scholarship/:id` — Delete a scholarship  

---

### 👑 Admin Only (`/admin`)

- `GET /users` — Fetch all users  
- `PUT /change-role` — Change a user’s role  
- `DELETE /delete-user` — Delete a user by email  

---

## 💳 Payment Integration

- Integrated **Stripe** for handling payments such as application fees or service charges.  
- Store Stripe secret keys securely in `.env`.  

---

## 🔧 Setup Instructions

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-username/scholarship-backend.git
   cd scholarship-backend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   Create a `.env` file in the root folder:

   ```
   STRIPE_SEC_KEY=your_stripe_secret_key
   # Add Firebase and MongoDB config variables as needed
   ```

4. **Run the server**

   ```bash
   npm run dev
   ```

---

## 🤝 Contribution

Contributions are welcome! Feel free to open issues or submit pull requests.

---

## 📜 License

MIT License

---

## 👨‍💻 Author

Scholarship Management Team
