import React from 'react';
import ReactDOM from 'react-dom/client';
import { MantineProvider, createTheme } from '@mantine/core';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import '@mantine/core/styles.css';
import './styles.css';
import { store } from './app/store';
import { App } from './app/App';
const theme = createTheme({ primaryColor: 'teal', fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', headings: { fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif' }, defaultRadius: 'md' });
async function start() {
    const { worker } = await import('./shared/api/browser');
    await worker.start({ onUnhandledRequest: 'bypass' });
    ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><Provider store={store}><MantineProvider theme={theme}><BrowserRouter><App /></BrowserRouter></MantineProvider></Provider></React.StrictMode>);
}
start().catch(error => { document.getElementById('root')!.textContent = `Unable to start the demo: ${String(error)}`; });
