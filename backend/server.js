const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const cors = require('cors');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');

const app = express();
app.use(express.json());
app.use(cors());

// Configure Multer for temp file storage
const upload = multer({ dest: 'uploads/' }); 

// 1. Database Connection
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/localdb";
mongoose.connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB Atlas!'))
  .catch(err => console.error('MongoDB connection error:', err));

// 2. Schema
const EstimateSchema = new mongoose.Schema({
  projectName: String,
  instanceType: String,
  hoursRan: Number,
  estimatedCost: Number,
  createdAt: { type: Date, default: Date.now }
});
const Estimate = mongoose.model('Estimate', EstimateSchema);

const AWS_PRICING = { "t2.micro": 0.0116, "m5.large": 0.096, "c5.xlarge": 0.17 };

// 3. API Route: Handle CSV Upload & Analysis
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).send('No file uploaded.');

  const results = [];
  let totalCost = 0;
  const projectBreakdown = {};

  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on('data', (data) => {
      // Clean up whitespace from CSV headers/values just in case
      const pName = data.projectName?.trim();
      const iType = data.instanceType?.trim();
      const hrs = parseFloat(data.hoursRan);

      if (!pName || !iType || isNaN(hrs)) return; // Skip invalid rows

      const rate = AWS_PRICING[iType] || 0.01;
      const cost = hrs * rate;
      
      results.push({ projectName: pName, instanceType: iType, hoursRan: hrs, estimatedCost: cost });
      totalCost += cost;
      projectBreakdown[pName] = (projectBreakdown[pName] || 0) + cost;
    })
    .on('end', async () => {
      // Save to database
      if (results.length > 0) {
        await Estimate.insertMany(results);
      }
      
      // Cleanup temp file
      fs.unlinkSync(req.file.path);

      // Send analysis back to React
      const mostExpensive = Object.keys(projectBreakdown).length > 0 
        ? Object.keys(projectBreakdown).reduce((a, b) => projectBreakdown[a] > projectBreakdown[b] ? a : b)
        : "N/A";

      res.json({
        summary: {
          totalEntries: results.length,
          totalCost: totalCost.toFixed(2),
          mostExpensiveProject: mostExpensive
        }
      });
    });
});

// 4. Serve React App in Production
app.use(express.static(path.join(__dirname, 'dist')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));