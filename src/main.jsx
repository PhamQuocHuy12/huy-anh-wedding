import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/base.css';
import './styles/mobile.css';
import './styles/desktop.css';
import './styles/invitation.css';
import './styles/wedding-details.css';
import './styles/mobile-collage.css';
import './styles/gifts.css';
import './styles/rsvp.css';

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
