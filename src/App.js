import SKUInspectionApp from './components/SKUInspectionApp';

function App() {
  console.log('SKUInspectionApp imported:', SKUInspectionApp);
  console.log('Type:', typeof SKUInspectionApp);
  
  if (!SKUInspectionApp) {
    return <div className="p-8 text-red-600 text-2xl">Component failed to import</div>;
  }
  
  try {
    return <SKUInspectionApp />;
  } catch (error) {
    return <div className="p-8 text-red-600">Error rendering: {error.toString()}</div>;
  }
}

export default App;