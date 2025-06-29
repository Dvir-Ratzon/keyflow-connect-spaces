
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

console.log('🔥 main.tsx - Starting application');

// Add error handling for uncaught errors
window.addEventListener('error', (event) => {
  console.error('🔥 Global error caught:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('🔥 Unhandled promise rejection:', event.reason);
});

try {
  console.log('🔥 main.tsx - Getting root element');
  const rootElement = document.getElementById("root");
  
  if (!rootElement) {
    console.error('🔥 main.tsx - Root element not found!');
    throw new Error('Root element not found');
  }
  
  console.log('🔥 main.tsx - Creating React root');
  const root = ReactDOM.createRoot(rootElement);
  
  console.log('🔥 main.tsx - Rendering App component');
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
  
  console.log('✅ main.tsx - App rendered successfully');
} catch (error) {
  console.error('❌ main.tsx - Failed to render app:', error);
  
  // Fallback: show error message in the DOM
  const rootElement = document.getElementById("root");
  if (rootElement) {
    rootElement.innerHTML = `
      <div style="padding: 20px; font-family: Arial, sans-serif; direction: rtl;">
        <h1 style="color: red;">שגיאה בטעינת האפליקציה</h1>
        <p>אירעה שגיאה בטעינת האפליקציה. אנא בדוק את ה-console לפרטים נוספים.</p>
        <p>Error: ${error}</p>
        <button onclick="window.location.reload()" style="padding: 10px 20px; margin-top: 10px;">רענן דף</button>
      </div>
    `;
  }
}
