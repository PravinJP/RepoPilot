import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ProcessingCard } from '../components/ProcessingCard';

export function Processing() {
  const location = useLocation();
  const navigate = useNavigate();
  
  
  const { repoName = 'Unknown Repo', repoId, localPath = 'Pending clone...' } = location.state || {};

  const [currentStep, setCurrentStep] = useState(1);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!repoId) {
      navigate('/'); 
      return;
    }

    
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) return 95; 
        return prev + 1;
      });
    }, 400);

    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= 4) return 4;
        return prev + 1;
      });
    }, 4000);

    
    const finishTimeout = setTimeout(() => {
      setProgress(100);
      setCurrentStep(5);
      
      setTimeout(() => {
        
        navigate('/workspace', { state: { repoName, repoId } });
      }, 1500);
    }, 15000); 

    return () => {
      clearInterval(progressInterval);
      clearInterval(stepInterval);
      clearTimeout(finishTimeout);
    };
  }, [navigate, repoName, repoId]);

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