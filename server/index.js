const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
require('dotenv').config();
const { initializeApp, cert } = require('firebase-admin/app');
const path = require('path');
const os = require('os');
const authMiddleware = require('./middleware/authMiddleware');
const Project = require('./Models/Project');

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
  : require(
      path.join(
        os.homedir(),
        '.huestudio-secrets',
        'serviceAccountKey.json'
      )
    );

initializeApp({
  credential: cert(serviceAccount)
});

console.log('Firebase Admin initialized successfully!');

const app = express();

app.use(cors({
  origin: [
    'http://localhost:4200',
    'https://huestudio-150d5.web.app',
    'https://huestudio-150d5.firebaseapp.com'
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
// Trust Render's reverse proxy
if (process.env.RENDER === 'true') {
    app.set('trust proxy', 1);
}

// API rate limiting
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: 'Too many requests. Please try again later.'
    }
});

app.use(apiLimiter);

app.use(express.json({ limit: '20mb' }));

app.get('/', (req, res) => {
    res.json({
        message: 'HueStudio Backend is Running',
        status: 'success'
    });
});

 // Save project to MongoDB
app.post('/api/projects', authMiddleware, async (req, res) => {
  try {
    const { name, projectData } = req.body;

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      !projectData ||
      typeof projectData !== 'object' ||
      Array.isArray(projectData)
    ) {
      return res.status(400).json({
        message: 'Valid project name and data are required'
      });
    }

    const project = await Project.create({
      userId: req.user.uid,
      name: name.trim(),
      projectData
    });

    res.status(201).json({
      message: 'Project saved successfully!',
      project
    });

  } catch (error) {
   console.error('Save project failed:', {
  name: error.name,
  code: error.code,
  codeName: error.codeName,
  message: error.message
});

    res.status(500).json({
      message: 'Failed to save project'
    });
  }
});

// Delete an authenticated user's project
app.delete('/api/projects/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid project ID'
      });
    }

    const project = await Project.findOneAndDelete({
      _id: id,
      userId: req.user.uid
    });

    if (!project) {
      return res.status(404).json({
        message: 'Project not found'
      });
    }

    res.status(200).json({
      message: 'Project deleted successfully!'
    });

  } catch (error) {
    console.error('Delete project failed:', error.name);

    res.status(500).json({
      message: 'Failed to delete project'
    });
  }
});

// Update an authenticated user's project
app.put('/api/projects/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, projectData } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid project ID'
      });
    }

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      !projectData ||
      typeof projectData !== 'object' ||
      Array.isArray(projectData)
    ) {
      return res.status(400).json({
        message: 'Valid project name and data are required'
      });
    }

    const project = await Project.findOneAndUpdate(
      {
        _id: id,
        userId: req.user.uid
      },
      {
        $set: {
          name: name.trim(),
          projectData
        }
      },
     {
  returnDocument: 'after',
  runValidators: true
}
    );

    if (!project) {
      return res.status(404).json({
        message: 'Project not found'
      });
    }

    res.status(200).json({
      message: 'Project updated successfully!',
      project
    });

  } catch (error) {
    console.error('Update project failed:', error.name);

    res.status(500).json({
      message: 'Failed to update project'
    });
  }
});

// Get all projects of the authenticated user
app.get('/api/projects', authMiddleware, async (req, res) => {
  try {
    const projects = await Project.find({
      userId: req.user.uid
    }).sort({ createdAt: -1 });

    res.status(200).json({
      message: 'Projects fetched successfully!',
      projects
    });

  } catch (error) {
    console.error('Fetch projects failed:', error.name);

    res.status(500).json({
      message: 'Failed to fetch projects'
    });
  }
});




const PORT = process.env.PORT || 5001;

mongoose.connect(process.env.MONGODB_URI, {
  dbName: 'huestudio'
})
    .then(() => {
        console.log('MongoDB connected successfully!');

        app.listen(PORT, () => {
            console.log(`HueStudio server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error('MongoDB connection failed:', error.name, error.code, error.codeName);
        process.exit(1);
    });