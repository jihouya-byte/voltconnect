import React from 'react';
import {createRoot,hydrateRoot} from 'react-dom/client';
import App from './App.jsx';
import {getPage} from './content.js';
const node=document.getElementById('root');const page=getPage(location.pathname, import.meta.env.BASE_URL);const app=<App page={page}/>;if(node.querySelector('main'))hydrateRoot(node,app);else createRoot(node).render(app);
