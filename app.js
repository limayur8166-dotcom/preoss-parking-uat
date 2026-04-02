'use strict';

const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Health check endpoint (required by ALB target group)
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', service: 'preoss-parking-uat' });
});

// Parking slot availability
app.get('/api/parking/slots', (req, res) => {
  res.json({
    total: 100,
    available: 45,
    occupied: 55,
    reserved: 0,
  });
});

// Reserve a parking slot
app.post('/api/parking/reserve', (req, res) => {
  const { slotId, vehicleNumber, duration } = req.body;
  if (!slotId || !vehicleNumber) {
    return res.status(400).json({ error: 'slotId and vehicleNumber are required' });
  }
  res.status(201).json({
    reservationId: `RES-${Date.now()}`,
    slotId,
    vehicleNumber,
    duration: duration || 60,
    status: 'confirmed',
  });
});

// Release a parking slot
app.delete('/api/parking/reserve/:reservationId', (req, res) => {
  const { reservationId } = req.params;
  res.json({ reservationId, status: 'released' });
});

app.listen(PORT, () => {
  console.log(`Preoss Parking UAT service running on port ${PORT}`);
});

module.exports = app;
