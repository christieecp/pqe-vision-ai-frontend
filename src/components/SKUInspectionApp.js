import { useState, useRef, useEffect } from 'react';
import { Camera, Upload, CheckCircle, XCircle, Scan, ChevronRight, Home } from 'lucide-react';

export default function SKUInspectionApp() {
  const [currentStep, setCurrentStep] = useState(1);
  const [skuEntry, setSkuEntry] = useState('');
  const [scannedSku, setScannedSku] = useState(null);
  const [selectedProcess, setSelectedProcess] = useState(null);
  const [capturedImages, setCapturedImages] = useState([]);
  const [inspectionData, setInspectionData] = useState({});
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const steps = [
    { id: 1, name: 'Scan SKU', icon: Scan },
    { id: 2, name: 'Teardown SKU', icon: Camera },
    { id: 3, name: 'Select Process', icon: CheckCircle },
    { id: 4, name: 'Collect Data', icon: Upload },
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

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch (err) {
      console.error('Camera access error:', err);
      alert('Unable to access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      setCameraActive(false);
    }
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d').drawImage(video, 0, 0);
      const imageData = canvas.toDataURL('image/jpeg');
      setCapturedImages([...capturedImages, { id: Date.now(), data: imageData }]);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCapturedImages([...capturedImages, { id: Date.now(), data: event.target.result }]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSkuScan = () => {
    if (skuEntry.trim()) {
      setScannedSku(skuEntry);
      setCurrentStep(2);
    }
  };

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
    alert('Data submitted successfully!');
    setCurrentStep(1);
    setSkuEntry('');
    setScannedSku(null);
    setSelectedProcess(null);
    setCapturedImages([]);
    setInspectionData({});
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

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
            Button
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
                  onChange={(e) => setSkuEntry(e.target.value)}
                  placeholder="000-000-00"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onKeyPress={(e) => e.key === 'Enter' && handleSkuScan()}
                />
              </div>

              <div className="flex flex-col items-center justify-center py-12">
                <Scan className="w-24 h-24 text-gray-300 mb-4" />
                <h3 className="text-xl font-semibold mb-2">No SKU Scanned</h3>
                <p className="text-gray-500 text-center max-w-md">
                  Please scan a SKU barcode or enter a SKU number above to begin the inspection process
                </p>
                <button
                  onClick={handleSkuScan}
                  disabled={!skuEntry.trim()}
                  className="mt-6 px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
                >
                  Start Inspection
                </button>
              </div>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg shadow-md p-8">
              <h2 className="text-2xl font-bold mb-6">Teardown SKU: {scannedSku}</h2>
              
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h3 className="font-semibold text-lg mb-3">Components to Measure</h3>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                    <span>Main Housing Unit</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                    <span>Circuit Board Assembly</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                    <span>Power Supply Module</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                    <span>Display Screen</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                    <span>Connector Cables</span>
                  </li>
                </ul>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <button
                  onClick={startCamera}
                  disabled={cameraActive}
                  className="flex items-center justify-center gap-2 px-6 py-4 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:bg-gray-400 transition"
                >
                  <Camera className="w-5 h-5" />
                  Start Camera
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center justify-center gap-2 px-6 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                >
                  <Upload className="w-5 h-5" />
                  Upload Image
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />

              {cameraActive && (
                <div className="mb-6">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full rounded-lg border-2 border-gray-300"
                  />
                  <div className="flex gap-4 mt-4">
                    <button
                      onClick={captureImage}
                      className="flex-1 px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                    >
                      Capture Photo
                    </button>
                    <button
                      onClick={stopCamera}
                      className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700"
                    >
                      Stop Camera
                    </button>
                  </div>
                </div>
              )}

              <canvas ref={canvasRef} className="hidden" />

              {capturedImages.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-semibold mb-3">Captured Images ({capturedImages.length})</h3>
                  <div className="grid grid-cols-3 gap-4">
                    {capturedImages.map((img) => (
                      <div key={img.id} className="relative">
                        <img src={img.data} alt="Captured" className="w-full h-32 object-cover rounded-lg border" />
                        <button
                          onClick={() => setCapturedImages(capturedImages.filter(i => i.id !== img.id))}
                          className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={() => setCurrentStep(3)}
                disabled={capturedImages.length === 0}
                className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
              >
                Continue to Process Selection
              </button>
            </div>
          </div>
        )}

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
                <p className="text-gray-600">Images: {capturedImages.length}</p>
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