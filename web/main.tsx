import {createRoot} from 'react-dom/client';
import Home from '../app/page';
import '../app/globals.css';
if('serviceWorker' in navigator&&import.meta.env.PROD)navigator.serviceWorker.register('/sw.js').catch(()=>{});
createRoot(document.getElementById('root')!).render(<Home/>);
