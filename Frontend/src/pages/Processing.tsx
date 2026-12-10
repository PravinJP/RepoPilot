import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ProcessingCard } from '../components/ProcessingCard';

export function Processing() {
  const location = useLocation();
  const navigate = useNavigate();
  
  
  const { url, repoName } = location.state || { url: '', repoName: 'Unknown Repo' };

  const [currentStep, setCurrentStep] = useState(1);
  const [progress, setProgress] = useState(0);
  const [localPath, setLocalPath] = useState('Pending clone...');

  useEffect(() => {
    if (!url) {
      navigate('/'); 
      return;
    }

    
    const startIngestion = async () => {
      try {
        const response = await fetch('http://localhost:8000/repos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url })
        });
        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.detail || 'Ingestion failed');
        }

        
        setLocalPath(data.local_path);
        setCurrentStep(5);
        setProgress(100);
        
        setTimeout(() => navigate('/chat'), 1500);

      } catch (error) {
        console.error('Ingestion error:', error);
        
        navigate('/', { state: { error: error.message } });
      }
    };

    
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return 90; // Hold at 90% until API returns
        return prev + 1;
      });
    }, 300);

    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= 4) return 4;
        return prev + 1;
      });
    }, 3000);

    startIngestion();

    return () => {
      clearInterval(progressInterval);
      clearInterval(stepInterval);
    };
  }, [url, navigate]);

  return (
    <div className="min-h-screen w-full bg-grid-spotlight flex items-center justify-center p-6">
      <ProcessingCard 
        repoName={repoName} 
        localPath={localPath} 
        currentStep={currentStep} 
        progressPercent={progress} 
      />
    </div>
  );
}