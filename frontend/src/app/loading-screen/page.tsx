"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import QuantumLoader from "../../components/QuantumLoader";
import { TelemetryEvent } from "../../types";

export default function LoadingScreen() {
  const router = useRouter();
  const [isComplete, setIsComplete] = useState(false);
  const [telemetryLogs, setTelemetryLogs] = useState<TelemetryEvent[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    // 1. Fetch form data from session storage
    const storedData = sessionStorage.getItem("chanakyaFormData");
    if (!storedData) {
      router.push("/");
      return;
    }

    const formData = JSON.parse(storedData);

    // 2. Fire the SSE API call
    const queryParams = new URLSearchParams({
      company_name: formData.companyName || "",
      company_url: formData.companyUrl || "",
      industry_vertical: formData.industryVertical || "",
      value_proposition: formData.valueProposition || ""
    });
    
    const eventSource = new EventSource(`http://127.0.0.1:8000/analyze-stream?${queryParams.toString()}`);

    eventSource.onmessage = (event) => {
      try {
        const parsed: TelemetryEvent = JSON.parse(event.data);
        
        if (parsed.type === "telemetry") {
          setTelemetryLogs(prev => [...prev, parsed]);
        } else if (parsed.type === "error") {
          console.error("Analysis Error:", parsed.message);
          setErrorMsg(parsed.message);
          eventSource.close();
          sessionStorage.removeItem("chanakyaFormData");
          setTimeout(() => router.push("/"), 2000);
        } else if (parsed.type === "complete") {
          // Store result for dashboard
          sessionStorage.setItem("chanakyaAnalysisData", JSON.stringify(parsed.data));
          
          // Trigger the completion state
          setIsComplete(true);
          eventSource.close();

          // Delay for 1.5 seconds so user can see "INTELLIGENCE ACQUIRED"
          setTimeout(() => {
            router.push("/dashboard");
          }, 1500);
        }
      } catch (error) {
        console.error("Failed to parse SSE event:", error);
      }
    };

    eventSource.onerror = (error) => {
      console.error("SSE Connection Error:", error);
      eventSource.close();
      if (!isComplete) {
        setErrorMsg("Connection to intelligence server lost.");
        sessionStorage.removeItem("chanakyaFormData");
        setTimeout(() => router.push("/"), 2000);
      }
    };

    return () => {
      eventSource.close();
    };
  }, [router]);

  const handleCancel = () => {
    router.push("/");
  };

  return (
    <>
      {errorMsg && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-rose-900/90 text-rose-200 px-6 py-3 rounded-lg border border-rose-500 shadow-2xl">
          Error: {errorMsg}
        </div>
      )}
      <QuantumLoader isComplete={isComplete} onCancel={handleCancel} telemetryLogs={telemetryLogs} />
    </>
  );
}
