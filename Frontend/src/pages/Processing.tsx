import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ProcessingCard } from "../components/ProcessingCard";
import { apiClient } from "../api/client";
import { useAuth } from "../context/AuthContext";

export function Processing() {
  const location = useLocation();
  const navigate = useNavigate();
  const { url } = location.state || {};

  const [currentStep, setCurrentStep] = useState(1);
  const [progress, setProgress] = useState(0);
  const [repoName, setRepoName] = useState("Loading...");
  const [localPath, setLocalPath] = useState("Cloning...");
  const [fileCount, setFileCount] = useState(0);
  const [error, setError] = useState("");
  const { user } = useAuth();
 const storageKey = user ? `recentRepos_${user.id}` : 'recentRepos_guest';


  useEffect(() => {
    if (!url) {
      navigate("/");
      return;
    }

    let progressTimer: ReturnType<typeof setInterval>;
    let stepTimer: ReturnType<typeof setInterval>;

    const simulateProgress = () => {
      progressTimer = setInterval(() => {
        setProgress((prev) => (prev >= 95 ? 95 : prev + 1));
      }, 400);

      stepTimer = setInterval(() => {
        setCurrentStep((prev) => (prev >= 4 ? 4 : prev + 1));
      }, 4000);
    };

    const ingest = async () => {
      simulateProgress();

      try {
        const repo = await apiClient.ingestRepo(url);
        const formattedName = url
          .replace(/^https?:\/\/github\.com\//i, "")
          .replace(/\/$/, "");

        setRepoName(formattedName);
        setLocalPath(repo.local_path);
        setFileCount(repo.file_count);

        setProgress(100);
        setCurrentStep(5);

        
const recent = JSON.parse(localStorage.getItem(storageKey) || '[]');
const newRepo = { id: repo.id, name: formattedName, url: url };  // id is critical
localStorage.setItem(storageKey, JSON.stringify(
  [newRepo, ...recent.filter((r: any) => r.url !== url)].slice(0, 10)
));

        clearInterval(progressTimer);
        clearInterval(stepTimer);

        setTimeout(() => {
          navigate("/workspace", {
            state: { repoId: repo.id, repoName: formattedName },
            replace: true,
          });
        }, 1500);
      } catch (err: any) {
        clearInterval(progressTimer);
        clearInterval(stepTimer);
        setError(err.message);
        setCurrentStep(0);
      }
    };

    ingest();

    return () => {
      clearInterval(progressTimer);
      clearInterval(stepTimer);
    };
  }, [url, navigate]);

  return (
    <div className="min-h-screen w-full bg-grid-spotlight flex items-center justify-center p-6">
      {error ? (
        <div className="bg-surface border border-error p-6 rounded text-center max-w-md">
          <p className="text-error font-bold mb-2">Ingestion Failed</p>
          <p className="text-white text-sm mb-4">{error}</p>
          <button
            onClick={() => navigate("/")}
            className="bg-primary text-white px-4 py-2 rounded"
          >
            Go Back
          </button>
        </div>
      ) : (
        <ProcessingCard
          repoName={repoName}
          localPath={localPath}
          currentStep={currentStep}
          progressPercent={progress}
          fileCount={fileCount}
        />
      )}
    </div>
  );
}
