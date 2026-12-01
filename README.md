
# 🎨 HueStudio — AI-Powered Wall Paint Visualizer

> Imagine it. Paint it. Love it.

![Angular](https://img.shields.io/badge/Angular-Frontend-DD0031?logo=angular)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=node.js)
![Express](https://img.shields.io/badge/Express.js-REST_API-000000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb)
![Firebase](https://img.shields.io/badge/Firebase-Authentication-FFCA28?logo=firebase)
![TypeScript](https://img.shields.io/badge/TypeScript-Language-3178C6?logo=typescript)
![AI](https://img.shields.io/badge/AI-Semantic_Segmentation-8B5CF6)
![Deployment](https://img.shields.io/badge/Deployment-Live-success)

HueStudio is an AI-powered, full-stack wall paint visualization platform that enables users to digitally transform interior spaces before applying actual paint.

Built using the MEAN stack, Firebase Authentication, and browser-based artificial intelligence, HueStudio combines computer vision, interactive image processing, cloud project management, and responsive web design into a unified home design experience.

## 🌐 Live Application

| Resource | Link |
|---|---|
| Live Website | [Launch HueStudio](https://huestudio-150d5.web.app) |
| Backend API | [HueStudio API](https://huestudio-ai-wall-paint-visualizer.onrender.com) |
| Source Code | [GitHub Repository](https://github.com/sonamdas-codes/HueStudio-AI-Wall-Paint-Visualizer) |

---

## 📌 Project Overview

Choosing the right wall colour can be challenging without understanding how it will appear in a real environment.

HueStudio addresses this problem by allowing users to upload room photographs, automatically identify wall regions using artificial intelligence, experiment with different colours, and preview transformed spaces in real time.

The platform also provides manual painting tools, personalized accounts, and cloud-based project management.

Originally developed as part of a Frontend Development Internship at United Mentor, HueStudio has evolved into a full-stack AI-powered web application.

---

## ✨ Key Features

### 🤖 AI-Powered Wall Detection

- Automatic wall detection using semantic image segmentation.
- Intelligent wall mask generation.
- Browser-based AI inference.
- Real-time paint application.
- Brush and eraser refinement tools.
- Manual correction of AI-generated wall selections.
- AI processing indicators.

### 🖌️ Manual Painting Studio

- Interactive polygon-based wall selection.
- Multiple wall selections.
- Custom colour application.
- Undo and redo functionality.
- Clear and reset selections.
- Precise manual painting controls.

### 🎨 Smart Colour Studio

- Curated colour palettes.
- Custom colour picker.
- Adjustable paint opacity.
- Matte, Satin, and Glossy finish previews.
- Searchable shade library.
- Intelligent colour recommendations based on image colours.

### 🖼️ Image Visualization

- Upload personal room photographs.
- Built-in sample room.
- Real-time paint previews.
- Before and after comparison.
- Download transformed images in PNG format.

### 🔐 Authentication and Account Management

- Firebase email and password authentication.
- Google Sign-In.
- Guest access.
- Password reset functionality.
- Minimum 15-character password validation for registration.
- Personalized user profile dashboard.
- Profile name and photo customization.
- Secure sign-out functionality.
- Server-side Firebase ID token verification.

### ☁️ Cloud Project Management

- MongoDB Atlas cloud database integration.
- Create and save multiple painting projects.
- Retrieve previously saved designs.
- Update existing projects.
- Delete unwanted projects.
- Project preview thumbnails.
- Account-specific project ownership.
- Cross-device project retrieval for authenticated users.
- Browser-local project storage for guest users.

### 📱 Responsive User Experience

- Modern and minimal interface.
- Mobile-friendly layouts.
- Interactive painting controls.
- Contextual quick-start guidance.
- Personalized account dashboard.
- Desktop and mobile support.

---

## 🛠️ Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| Angular | Frontend application framework |
| TypeScript | Application logic |
| HTML5 | User interface structure |
| SCSS | Styling and responsive design |
| HTML Canvas API | Image processing and rendering |
| LocalStorage | Guest project persistence |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | Server-side runtime |
| Express.js | REST API development |
| MongoDB Atlas | Cloud database |
| Mongoose | Database modeling and interaction |
| Firebase Admin SDK | Server-side authentication |
| Express Rate Limit | API request rate limiting |
| CORS | Cross-origin access configuration |
| dotenv | Environment variable management |

### Artificial Intelligence

| Technology | Purpose |
|---|---|
| Transformers.js | Browser-based AI inference |
| SegFormer | Semantic image segmentation |
| WebAssembly | AI model execution |
| Computer Vision | Wall region identification |

### Deployment and Development Tools

| Technology | Purpose |
|---|---|
| Firebase Hosting | Frontend deployment |
| Render | Backend deployment |
| Git | Version control |
| GitHub | Source code management |
| GitHub Actions | Automated workflows |
| CodeQL | Static security analysis |
| npm | Dependency management |

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User] --> B[Angular Frontend]
    B --> C[Firebase Authentication]
    C -->|Firebase ID Token| B

    B --> D[Transformers.js]
    D --> E[SegFormer AI Model]
    E --> F[Wall Segmentation Mask]
    F --> G[Canvas Rendering Engine]
    G --> B

    B -->|Authenticated REST Requests| H[Express.js API]
    H --> I[API Rate Limiting]
    I --> J[Firebase Admin Verification]
    J --> K[Project Management]
    K --> L[(MongoDB Atlas)]

    B --> M[Guest LocalStorage]
    B --> N[PNG Image Export]
```

### Architecture Overview

HueStudio follows a full-stack architecture with separate frontend, backend, authentication, AI processing, and database components.

The Angular frontend manages the user interface and image visualization. Artificial intelligence inference runs directly within the browser.

Authenticated project operations are handled through an Express REST API. Firebase Admin verifies user identity before protected database operations are performed.

MongoDB Atlas stores authenticated users' saved projects, while guest projects remain in browser-local storage.

---

## 🧠 How AI Wall Detection Works

1. The user uploads a room photograph or selects the sample room.
2. The pretrained AI segmentation model processes the image.
3. Wall regions are identified using semantic segmentation.
4. A wall mask is generated from the detected regions.
5. The selected paint colour is applied to the wall mask.
6. Users refine the result using brush and eraser tools.
7. The transformed image can be saved or downloaded.

### AI Model

The application integrates the following pretrained semantic segmentation model:

`Xenova/segformer-b2-finetuned-ade-512-512`

The model is executed directly in the browser using Transformers.js and WebAssembly.

This architecture avoids requiring a dedicated GPU inference server for wall segmentation.

---

## 🔌 REST API Documentation

### Base URL

`https://huestudio-ai-wall-paint-visualizer.onrender.com`

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/` | Backend service status | No |
| GET | `/api/projects` | Retrieve user projects | Required |
| POST | `/api/projects` | Create a new project | Required |
| PUT | `/api/projects/:id` | Update an existing project | Required |
| DELETE | `/api/projects/:id` | Delete a project | Required |

### Authentication

Protected endpoints require a valid Firebase ID token.

```http
Authorization: Bearer <FIREBASE_ID_TOKEN>
Content-Type: application/json
```

The backend verifies the token and associates project operations with the authenticated user's identity.

### Example Project Request

```json
{
  "name": "Living Room Design",
  "projectData": {
    "color": "#8A9A5B",
    "colorName": "Sage Green",
    "opacity": 0.75,
    "finish": "Matte"
  }
}
```

This is an illustrative request. Actual saved projects contain additional image, mask, thumbnail, and painting state information.

### API Rate Limiting

The backend implements a request limit of 100 requests per 15-minute window for rate-limited API routes.

Excessive requests may receive an HTTP 429 response.

---

## 🔒 Security and Data Management

HueStudio incorporates multiple application security controls.

- Firebase-based user authentication.
- Server-side Firebase ID token verification.
- Protected project management endpoints.
- User-specific database operations.
- Restricted CORS origins.
- API rate limiting.
- Render reverse proxy configuration.
- Environment-based credential management.
- Firebase Admin credentials excluded from version control.
- MongoDB Atlas network access restrictions.
- HTTPS-enabled deployment.
- Automated dependency auditing.
- GitHub CodeQL static security analysis.

### Security Validation

| Security Check | Recorded Result |
|---|---|
| GitHub CodeQL pull request checks | Passed |
| Open CodeQL alerts on main | 0 |
| Closed CodeQL alerts | 7 |
| npm dependency audit | 0 reported vulnerabilities at last check |
| Unauthorized API access | Rejected during testing |
| Rate limiting headers | Verified locally |
| Backend deployment | Successful |

These results reflect completed checks during development and do not constitute a comprehensive security audit.

---

## 🚀 Getting Started

### Prerequisites

- Node.js compatible with the project's Angular version
- npm
- Git
- A modern web browser
- Firebase project
- MongoDB Atlas account or compatible MongoDB instance

### 1. Clone the Repository

```bash
git clone https://github.com/sonamdas-codes/HueStudio-AI-Wall-Paint-Visualizer.git
```

### 2. Navigate to the Project

```bash
cd HueStudio-AI-Wall-Paint-Visualizer
```

### 3. Install Frontend Dependencies

```bash
npm ci
```

### 4. Install Backend Dependencies

```bash
cd server
npm ci
```

### 5. Configure Backend Environment Variables

Create a `.env` file inside the `server` directory.

```env
PORT=5001
MONGODB_URI=your_mongodb_connection_string
FIREBASE_SERVICE_ACCOUNT=your_firebase_service_account_json
```

Configure your own Firebase project and MongoDB database before running an independent deployment.

Never commit actual database credentials, service account keys, or environment files to GitHub.

### 6. Start the Backend

From the `server` directory:

```bash
npm start
```

The local backend runs at:

`http://localhost:5001`

### 7. Start the Frontend

Open a separate terminal in the repository root.

```bash
npx ng serve --open
```

The Angular application runs at:

`http://localhost:4200`

For independent deployments, configure the Firebase client settings, authorized domains, CORS origins, and frontend API URL to match your environment.

### 8. Production Build

```bash
npx ng build --configuration production
```

The generated frontend files are available in the `dist/client/browser` directory.

---

## 📂 Project Structure

```text
HueStudio-AI-Wall-Paint-Visualizer/
│
├── public/
│   ├── default-room.jpg
│   └── favicon.svg
│
├── server/
│   ├── Models/
│   │   └── Project.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── index.js
│   ├── package.json
│   └── package-lock.json
│
├── src/
│   ├── app/
│   │   ├── auth/
│   │   │   ├── auth.html
│   │   │   ├── auth.scss
│   │   │   └── auth.ts
│   │   ├── app.html
│   │   ├── app.scss
│   │   ├── app.ts
│   │   ├── auth.service.ts
│   │   ├── project.service.ts
│   │   └── firebase.config.ts
│   ├── index.html
│   ├── main.ts
│   └── styles.scss
│
├── .gitignore
├── angular.json
├── firebase.json
├── package.json
├── package-lock.json
└── README.md
```

---

## 🎯 How to Use

1. Create an account, sign in, or continue as a guest.
2. Upload a room photograph or choose the sample room.
3. Select Manual Painting or AI Auto Paint.
4. Choose your preferred wall colour.
5. Adjust opacity and paint finish.
6. Refine the painted areas if required.
7. Compare the original and transformed images.
8. Save your project or download the final image.
9. Sign in to access cloud-saved projects.

---

## 🌍 Deployment

| Component | Platform |
|---|---|
| Frontend | Firebase Hosting |
| Backend | Render |
| Database | MongoDB Atlas |
| Authentication | Firebase Authentication |
| Version Control | GitHub |

The frontend and backend are independently deployed, allowing the application to separate presentation, business logic, authentication, and database operations.

---

## ⚠️ Current Limitations

- AI wall detection accuracy depends on image quality, lighting, and room complexity.
- The initial AI model download may take time depending on internet speed.
- Complex wall boundaries may require manual brush or eraser adjustments.
- Paint finishes are digital approximations of real-world appearances.
- Render's free hosting tier may introduce cold-start delays after inactivity.
- Guest projects and custom profile photos remain browser-local.
- Large image-based projects are subject to API and database size limits.

---

## 🔮 Future Enhancements

- Improved AI segmentation accuracy.
- Advanced lighting and shadow preservation.
- AI-powered interior design recommendations.
- Paint quantity and cost estimation.
- Room-specific colour recommendations.
- Augmented reality visualization.
- Shareable project links.
- Dedicated cloud image storage.
- Enhanced automated testing.
- Advanced project analytics.

---

## 📚 Learning Outcomes

This project demonstrates practical experience in:

- Full-stack MEAN application development.
- Angular and TypeScript programming.
- Node.js and Express.js backend development.
- REST API design and integration.
- MongoDB cloud database management.
- Firebase authentication and authorization.
- Artificial intelligence integration.
- Computer vision and semantic segmentation.
- Interactive image processing.
- Responsive user interface development.
- API security and rate limiting.
- Cloud deployment.
- Git branching and pull request workflows.
- Automated static security analysis.

---

## 👩‍💻 Developer

**Sonam Das**

B.Tech — Artificial Intelligence and Machine Learning

Frontend Development Intern | AI & ML Enthusiast

GitHub: [sonamdas-codes](https://github.com/sonamdas-codes)

---

## 💚 Project Vision

HueStudio aims to make interior colour visualization more accessible, interactive, and intelligent by combining artificial intelligence with modern full-stack web technologies.

The project demonstrates how computer vision and cloud-based applications can work together to solve practical everyday design challenges.

---

<div align="center">

**HueStudio**

*Where Artificial Intelligence Meets Interior Design.*

Imagine it. Paint it. Love it.

Developed by Sonam Das

</div>
