import { useState, useRef, useEffect } from 'react';
import { CheckCircle, XCircle, Scan, ChevronRight, Home } from 'lucide-react';
// Import sku_dim.json
import skuDimData from '../sku_dim.json'; 


export default function SKUInspectionApp() {
  const [currentStep, setCurrentStep] = useState(1);
  const [skuEntry, setSkuEntry] = useState('');
  const [scannedSku, setScannedSku] = useState(null);
  const [selectedProcess, setSelectedProcess] = useState(null);
  const [inspectionData, setInspectionData] = useState({}); 
  
  // State for fetching SKU metadata
  const [skuMetadata, setSkuMetadata] = useState(null); 
  const [isFetchingSku, setIsFetchingSku] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  // Removed: videoRef, canvasRef, fileInputRef

  const steps = [
    { id: 1, name: 'Scan SKU', icon: Scan },
    // Step 2 updated from 'Teardown SKU' to 'SKU Metadata'
    { id: 2, name: 'SKU Metadata', icon: Scan }, 
    { id: 3, name: 'Select Process', icon: CheckCircle },
    { id: 4, name: 'Collect Data', icon: XCircle }, // Using XCircle for data entry visually 
    { id: 5, name: 'Approve Data', icon: CheckCircle },
    { id: 6, name: 'Submit Data', icon: CheckCircle }
  ];

  const processes = [
    'Visual Inspection',
    'Dimensional Check',
    'Weight Verification',
    'Label Verification',
    'Packaging Check',
    'Component Count'
  ];

  const inspectionCriteria = {
    'Visual Inspection': ['Surface Quality', 'Color Accuracy', 'Print Quality', 'Damage Check'],
    'Dimensional Check': ['Length', 'Width', 'Height', 'Tolerance'],
    'Weight Verification': ['Actual Weight', 'Expected Weight', 'Variance'],
    'Label Verification': ['Barcode Scan', 'Text Accuracy', 'Placement'],
    'Packaging Check': ['Seal Integrity', 'Material Quality', 'Protection'],
    'Component Count': ['Part Count', 'Assembly Check', 'Missing Items']
  };
  
  // --- NEW FUNCTION: Uses imported JSON data directly ---
  const fetchInspectionMetadata = async (sku) => {
    setIsFetchingSku(true);
    setFetchError(null);
    setSkuMetadata(null);
    
    // Simulate a small network delay for UX
    await new Promise(resolve => setTimeout(resolve, 300)); 

    // Find the SKU in the imported JSON data
    const data = skuDimData.find(item => item.THD_SKU === sku);

    if (data) {
      setSkuMetadata(data);
    } else {
      setFetchError(`SKU ${sku} not found in database.`);
    }

    setIsFetchingSku(false);
  };

  // --- UPDATED HANDLER: Calls fetch before proceeding ---
  const handleSkuScan = async () => {
    const trimmedSku = skuEntry.trim();
    if (!trimmedSku) return;

    await fetchInspectionMetadata(trimmedSku);

    // Only proceed if data was successfully fetched
    const dataFound = skuDimData.find(item => item.THD_SKU === trimmedSku);

    if (dataFound) {
        setScannedSku(trimmedSku);
        setCurrentStep(2);
    }
  };
  // --- END UPDATED HANDLER ---

  // Removed: startCamera, stopCamera, captureImage, handleFileUpload, useEffect for camera cleanup

  const handleProcessSelect = (process) => {
    setSelectedProcess(process);
    setCurrentStep(4);
  };

  const handleInspectionData = (criterion, value) => {
    setInspectionData({
      ...inspectionData,
      [criterion]: value
    });
  };

  const approveData = () => {
    setCurrentStep(6);
  };

  const submitData = () => {
    // --- FINAL STEP: Send collected data to backend ---
    console.log('Final data to submit:', {
        scannedSku,
        selectedProcess,
        skuMetadata,
        inspectionData,
        // Removed: imageCount
    });

    alert('Data submitted successfully!');
    setCurrentStep(1);
    setSkuEntry('');
    setScannedSku(null);
    setSelectedProcess(null);
    // Removed: setCapturedImages
    setInspectionData({});
    setSkuMetadata(null); // Reset metadata
  };

  
  // --- HELPER FUNCTION for the SKU Metadata step (Step 2) ---
  const renderSkuMetadata = () => {
    if (!skuMetadata) return <p className="text-red-500">No metadata found for this SKU.</p>;

    // Filter and format the data for display
    const keysToDisplay = [
      { key: 'MERCHANDISED_HEIGHT', label: 'Merchandised Height' }, 
      { key: 'MERCHANDISED_DEPTH', label: 'Merchandised Depth' }, 
      { key: 'MERCHANDISED_WIDTH', label: 'Merchandised Width' }, 
      { key: 'DOTCOM_SHIP_GW', label: 'Shipping Gross Weight' },
      { key: 'DOTCOM_SHIP_HGT', label: 'Shipping Height' },
      { key: 'DOTCOM_SHIP_WID', label: 'Shipping Width' },
      { key: 'DOTCOM_SHIP_DEP', label: 'Shipping Depth' },
    ];
    
    return (
      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="font-semibold text-xl mb-4 text-blue-800">Expected Measurements (SKU: {scannedSku})</h3>
        <div className="grid grid-cols-2 gap-4">
          {keysToDisplay.map(item => (
            <div key={item.key} className="flex flex-col p-3 bg-white rounded-md shadow-sm">
              <span className="text-xs font-medium text-gray-500">{item.label}</span>
              <span className="text-lg font-bold text-blue-600">{skuMetadata[item.key]}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-orange-600 text-white p-4 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white rounded flex items-center justify-center">
              <Home className="w-5 h-5 text-orange-600" />
            </div>
            <h1 className="text-xl font-bold">Vision AI</h1>
          </div>
          <button className="px-4 py-2 bg-orange-700 rounded hover:bg-orange-800 transition">
            Test
          </button>
        </div>
      </header>

      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    currentStep >= step.id ? 'bg-orange-600 text-white' : 'bg-gray-300 text-gray-600'
                  }`}>
                    {currentStep > step.id ? (
                      <CheckCircle className="w-6 h-6" />
                    ) : (
                      <span className="font-semibold">{step.id}</span>
                    )}
                  </div>
                  <span className={`text-xs mt-2 ${
                    currentStep >= step.id ? 'text-orange-900 font-medium' : 'text-gray-500'
                  }`}>
                    {step.name}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div className={`h-0.5 w-16 mx-2 ${
                    currentStep > step.id ? 'bg-orange-600' : 'bg-gray-300'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto p-6">
        {currentStep === 1 && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow-md p-8">
              <h2 className="text-3xl font-bold text-center mb-8">SKU Inspection</h2>
              
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">
                  <span className="text-red-600">*</span>SKU Entry
                </label>
                <input
                  type="text"
                  value={skuEntry}
                  onChange={(e) => {
                    setSkuEntry(e.target.value);
                    setFetchError(null); // Clear error when typing
                  }}
                  placeholder="e.g., 1007991862 or 1010323295"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onKeyPress={(e) => e.key === 'Enter' && handleSkuScan()}
                />
                {fetchError && (
                  <p className="mt-2 text-sm text-red-600">
                    {fetchError} Please check the SKU or try again.
                  </p>
                )}
              </div>

              <div className="flex flex-col items-center justify-center py-12">
                {isFetchingSku ? (
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
                    <p className="text-lg font-semibold text-orange-600">Fetching Data...</p>
                  </div>
                ) : (
                  <>
                    <Scan className="w-24 h-24 text-gray-300 mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Enter SKU to Proceed</h3>
                    <p className="text-gray-500 text-center max-w-md">
                      Please enter a SKU number above to fetch product metadata and begin the inspection process.
                    </p>
                    <button
                      onClick={handleSkuScan}
                      disabled={!skuEntry.trim() || isFetchingSku}
                      className="mt-6 px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
                    >
                      Start Inspection
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- UPDATED STEP 2: SKU Metadata --- */}
        {currentStep === 2 && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg shadow-md p-8">
              <h2 className="text-2xl font-bold mb-6">Review SKU Metadata</h2>
              
              {renderSkuMetadata()}
              
              <p className="text-gray-600 mb-6">
                Please verify the expected product dimensions and shipping information before selecting an inspection process.
              </p>

              <button
                onClick={() => setCurrentStep(3)}
                disabled={!skuMetadata}
                className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
              >
                Continue to Process Selection
              </button>
            </div>
          </div>
        )}
        {/* --- END UPDATED STEP 2 --- */}

        {currentStep === 3 && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg shadow-md p-8">
              <h2 className="text-2xl font-bold mb-6">Select Inspection Process</h2>
              <div className="grid grid-cols-2 gap-4">
                {processes.map((process) => (
                  <button
                    key={process}
                    onClick={() => handleProcessSelect(process)}
                    className="p-6 border-2 border-gray-300 rounded-lg hover:border-blue-600 hover:bg-blue-50 transition text-left"
                  >
                    <h3 className="font-semibold text-lg">{process}</h3>
                    <ChevronRight className="w-5 h-5 text-gray-400 mt-2" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {currentStep === 4 && selectedProcess && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg shadow-md p-8">
              <h2 className="text-2xl font-bold mb-2">{selectedProcess}</h2>
              <p className="text-gray-600 mb-6">SKU: {scannedSku}</p>
              
              <div className="space-y-4">
                {inspectionCriteria[selectedProcess].map((criterion) => (
                  <div key={criterion}>
                    <label className="block text-sm font-medium mb-2">{criterion}</label>
                    <input
                      type="text"
                      value={inspectionData[criterion] || ''}
                      onChange={(e) => handleInspectionData(criterion, e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder={`Enter ${criterion.toLowerCase()}`}
                    />
                  </div>
                ))}
              </div>

              <button
                onClick={() => setCurrentStep(5)}
                className="w-full mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Review Data
              </button>
            </div>
          </div>
        )}

        {currentStep === 5 && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg shadow-md p-8">
              <h2 className="text-2xl font-bold mb-6">Review and Approve Data</h2>
              
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <p className="font-semibold">SKU: {scannedSku}</p>
                <p className="text-gray-600">Process: {selectedProcess}</p>
                {/* Removed image count */}
                {skuMetadata && <p className="text-gray-600">Metadata Loaded: Yes</p>}
              </div>

              <div className="space-y-3 mb-6">
                {Object.entries(inspectionData).map(([key, value]) => (
                  <div key={key} className="flex justify-between p-3 bg-gray-50 rounded">
                    <span className="font-medium">{key}:</span>
                    <span className="text-gray-700">{value}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setCurrentStep(4)}
                  className="flex-1 px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
                >
                  Back to Edit
                </button>
                <button
                  onClick={approveData}
                  className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                >
                  Approve Data
                </button>
              </div>
            </div>
          </div>
        )}

        {currentStep === 6 && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <CheckCircle className="w-24 h-24 text-green-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-4">Data Approved</h2>
              <p className="text-gray-600 mb-8">
                All inspection data has been reviewed and approved. Click submit to finalize the inspection.
              </p>
              
              <button
                onClick={submitData}
                className="w-full px-6 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-lg font-semibold transition"
              >
                Submit Inspection Data
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}