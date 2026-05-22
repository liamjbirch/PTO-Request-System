const express = require('express');
const path = require('path');
const app = express();

// Use the port provided by Google Cloud, default to 8080
const port = process.env.PORT || 8080;

// Serve static files from the root directory
app.use(express.static(__dirname));

// Handle Single Page Application (SPA) routing
// Any request that doesn't match a static file serves index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(port, () => {
  console.log(`Server is running and listening on port ${port}`);
});