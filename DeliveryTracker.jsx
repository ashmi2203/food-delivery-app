import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import { io } from 'socket.io-client';

const socket = io('https://food-delivery-app-l4sz.onrender.com');

export default function DeliveryTracker({ orderId = 'ORD-1001', onBack }) {
  const [customerLoc] = useState([18.5314, 73.8446]); // Drop-off location
  const [riderLoc, setRiderLoc] = useState([18.5204, 73.8567]); // Dynamic rider location
  const [status, setStatus] = useState('Out for Delivery');

  useEffect(() => {
    socket.emit('join_order_room', orderId);

    socket.on('rider_location_updated', (data) => {
      setRiderLoc([data.lat, data.lng]);
      if (data.status) setStatus(data.status);
    });

    return () => {
      socket.off('rider_location_updated');
    };
  }, [orderId]);

  // Click this to test driver movement across the map
  const simulateMovement = () => {
    setRiderLoc(prev => {
      const newLat = prev[0] + (customerLoc[0] - prev[0]) * 0.25;
      const newLng = prev[1] + (customerLoc[1] - prev[1]) * 0.25;

      socket.emit('send_rider_location', {
        orderId,
        lat: newLat,
        lng: newLng,
        status: 'Out for Delivery'
      });
      return [newLat, newLng];
    });
  };

  return (
    <div style={{ maxWidth: '850px', margin: '20px auto', padding: '16px', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2>Live Map Delivery Tracking</h2>
        {onBack && (
          <button 
            onClick={onBack} 
            style={{ padding: '8px 16px', border: 'none', background: '#747d8c', color: '#fff', borderRadius: '6px', cursor: 'pointer' }}
          >
            ← Back
          </button>
        )}
      </div>

      <div style={{ background: '#f1f2f6', padding: '16px', borderRadius: '8px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ margin: 0 }}>Order ID: {orderId}</h3>
          <p style={{ margin: '6px 0 0 0', color: '#2ed573', fontWeight: 'bold' }}>● Status: {status}</p>
        </div>
        <button 
          onClick={simulateMovement}
          style={{ padding: '10px 16px', background: '#3742fa', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          🛵 Move Driver (Live Test)
        </button>
      </div>

      <MapContainer center={riderLoc} zoom={13} style={{ height: '450px', width: '100%', borderRadius: '10px' }}>
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={riderLoc}>
          <Popup>🛵 Delivery Partner (Moving)</Popup>
        </Marker>
        <Marker position={customerLoc}>
          <Popup>🏠 Customer Delivery Address</Popup>
        </Marker>
        <Polyline positions={[riderLoc, customerLoc]} color="#3742fa" dashArray="6, 6" />
      </MapContainer>
    </div>
  );
}