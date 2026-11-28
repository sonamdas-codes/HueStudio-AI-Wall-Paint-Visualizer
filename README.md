# 🎨 HueStudio — AI-Powered Wall Paint Visualizer

> Imagine it. Paint it. Love it.

HueStudio is an intelligent, interactive wall paint visualization application that allows users to transform their living spaces digitally before applying actual paint.

Built with Angular, Firebase Authentication, and AI-powered image segmentation, HueStudio combines modern frontend development with artificial intelligence to deliver an intuitive home design experience.

---

## 📌 Project Overview

Choosing the right wall colour can be challenging without visualizing how it will appear in a real environment.

HueStudio addresses this problem by allowing users to upload room photographs, automatically detect walls using AI, manually select painting areas, experiment with colours, and preview their transformed spaces in real time.

This project was developed as part of a Frontend Development Internship.

---

## ✨ Key Features

### 🤖 AI-Powered Wall Detection

- Automatic wall detection using semantic image segmentation.
- Intelligent wall masking.
- Real-time colour application.
- AI paint brush and eraser tools.
- Manual refinement of AI-generated selections.

### 🖌️ Manual Painting Tools

- Interactive polygon-based wall selection.
- Multiple wall selections.
- Custom colour application.
- Undo and redo functionality.
- Clear and reset selections.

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
- Real-time paint preview.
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
- Sign-out functionality.

### 📁 Project Management

- Save multiple painting projects.
- Reopen previously saved designs.
- Project preview thumbnails.
- Delete unwanted projects.
- Account-specific browser-local project storage.

### 📱 Responsive User Interface

- Modern and minimal design.
- Mobile-friendly layouts.
- Interactive painting controls.
- Contextual quick-start guidance.
- AI processing indicators.
- Desktop and mobile support.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|------------|---------|
| Angular | Frontend application framework |
| TypeScript | Application logic |
| HTML5 | User interface structure |
| SCSS | Styling and responsive design |
| Firebase Authentication | User authentication |
| Transformers.js | Browser-based AI inference |
| SegFormer | Semantic image segmentation |
| HTML Canvas API | Image processing and rendering |
| WebAssembly | AI model execution |
| LocalStorage | Local project persistence |
| Git and GitHub | Version control |

---

## 🧠 How AI Wall Detection Works

1. The user uploads a room photograph or selects the sample room.
2. The AI segmentation model processes the image.
3. Wall regions are identified using semantic segmentation.
4. A wall mask is generated from the detected regions.
5. The selected paint colour is applied to the wall mask.
6. Users can refine the result using brush and eraser tools.
7. The transformed image can be saved or downloaded.

### AI Model

The application uses the following pretrained semantic segmentation model:

`Xenova/segformer-b2-finetuned-ade-512-512`

The model is executed in the browser using Transformers.js and WebAssembly.

---

## 🚀 Getting Started

### Prerequisites

- Node.js compatible with the project's Angular version
- npm
- Git
- A modern web browser

### 1. Clone the Repository

```bash
git clone https://github.com/sonamdas-codes/HueStudio-AI-Wall-Paint-Visualizer.git
```

### 2. Navigate to the Project

```bash
cd HueStudio-AI-Wall-Paint-Visualizer
```

### 3. Install Dependencies

```bash
npm ci
```

### 4. Start the Development Server

```bash
npx ng serve --open
```

The application will be available at:

http://localhost:4200

### 5. Production Build

```bash
npx ng build
```

The generated build files are available in the `dist/client` directory.

---

## 📂 Project Structure

```text
HueStudio-AI-Wall-Paint-Visualizer/
│
├── public/
│   ├── default-room.jpg
│   └── favicon.svg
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
│   │   └── firebase.config.ts
│   │
│   ├── index.html
│   ├── main.ts
│   └── styles.scss
│
├── angular.json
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

---

## 🔒 Security and Data Management

- User authentication is managed through Firebase Authentication.
- New account registration includes password validation.
- User projects are organized using account-specific local storage keys.
- Saved projects and custom profile photos are stored locally in the browser.
- AI image segmentation is performed within the browser.

For independent deployments, configure your own Firebase project, authentication providers, authorized domains, and appropriate security settings.

---

## ⚠️ Current Limitations

- AI wall detection accuracy depends on image quality, lighting, and room complexity.
- The initial AI model download may take time depending on internet speed.
- Saved projects are browser-local and do not currently synchronize across devices.
- Complex wall boundaries may require manual brush or eraser adjustments.
- Paint finishes are digital approximations of real-world appearances.

---

## 🔮 Future Enhancements

- Cloud-based project synchronization.
- Improved AI segmentation accuracy.
- Advanced lighting and shadow preservation.
- AI-powered interior design recommendations.
- Paint quantity and cost estimation.
- Room-specific colour recommendations.
- Augmented reality visualization.
- Shareable project links.

---

## 📚 Learning Outcomes

This project demonstrates practical experience in:

- Angular application development.
- TypeScript programming.
- Responsive web design.
- Artificial intelligence integration.
- Image processing and semantic segmentation.
- Firebase authentication.
- User interface and user experience design.
- Client-side data management.
- Git and GitHub version control.

---

## 👩‍💻 Developer

**Sonam Das**

Frontend Development Intern | AI & ML Enthusiast

GitHub: [sonamdas-codes](https://github.com/sonamdas-codes)

---

## 💚 Project Vision

HueStudio aims to make interior colour visualization more accessible, interactive, and intelligent by combining artificial intelligence with modern web technologies.

**Imagine it. Paint it. Love it.**
