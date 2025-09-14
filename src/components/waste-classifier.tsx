
"use client";

import { classifyImageAction } from '@/app/actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { getWasteIcon } from '@/components/icons';
import type { ClassifyWasteOutput } from '@/ai/flows/classify-waste';
import { Camera, Image as ImageIcon, Loader2, Sparkles, Upload, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { EcoTips } from './eco-tips';
import { differenceInCalendarDays } from 'date-fns';

type Mode = 'upload' | 'camera';

export function WasteClassifier() {
  const { toast } = useToast();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<ClassifyWasteOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<Mode>('upload');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const cleanupCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const resetState = useCallback(() => {
    setImagePreview(null);
    setPrediction(null);
    if(fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    cleanupCamera();
  }, [cleanupCamera]);

  useEffect(() => {
    if (mode === 'camera') {
      startCamera();
    } else {
      cleanupCamera();
    }
    return () => cleanupCamera();
  }, [mode, cleanupCamera]);
  
  const startCamera = async () => {
    try {
      resetState();
      streamRef.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = streamRef.current;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      toast({ title: "Camera Error", description: "Could not access the camera. Please check permissions.", variant: "destructive" });
      setMode('upload');
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        resetState();
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClassify = async () => {
    if (!imagePreview) {
      toast({ title: 'No image selected', description: 'Please upload or capture an image first.', variant: 'destructive' });
      return;
    }
    setIsLoading(true);
    setPrediction(null);
    const result = await classifyImageAction(imagePreview);
    setIsLoading(false);

    if (result.success) {
      setPrediction(result.data);
      // Save to local storage
      try {
        const today = new Date();
        const storedData = JSON.parse(localStorage.getItem('userData') || 'null');
        const userData = storedData || {
            scanHistory: [],
            ecoPoints: 0,
            streak: { count: 0, lastScanDate: null }
        };
        
        userData.scanHistory.push({ category: result.data.category, timestamp: today.toISOString() });
        userData.ecoPoints += 10;
        
        if (userData.streak.lastScanDate) {
            const lastScan = new Date(userData.streak.lastScanDate);
            const daysDifference = differenceInCalendarDays(today, lastScan);
            if (daysDifference === 1) {
                userData.streak.count += 1; // Increment streak
            } else if (daysDifference > 1) {
                userData.streak.count = 1; // Reset streak
            }
        } else {
            userData.streak.count = 1; // First scan
        }
        userData.streak.lastScanDate = today.toISOString();
        
        localStorage.setItem('userData', JSON.stringify(userData));
      } catch (e) {
        console.error("Failed to save to local storage", e);
      }
    } else {
      toast({ title: 'Prediction Failed', description: result.error, variant: 'destructive' });
    }
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      context?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setImagePreview(dataUrl);
      cleanupCamera();
    }
  };

  const clearImage = () => {
    resetState();
    if(mode === 'camera') {
      startCamera();
    }
  };

  const renderResult = () => {
    if (!prediction) return null;
    const Icon = getWasteIcon(prediction.category);
    return (
      <div className="w-full space-y-6">
        <Card className="w-full bg-card/80 backdrop-blur-sm border-primary/20 shadow-md">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="flex-shrink-0 p-4 bg-primary/20 rounded-full">
                <Icon className="w-12 h-12 text-primary" />
              </div>
              <div className="flex-1 w-full text-center sm:text-left">
                <h2 className="text-3xl font-bold text-foreground">{prediction.category}</h2>
                <p className="text-sm text-muted-foreground">Confidence Score</p>
                <div className="flex items-center gap-2 mt-2">
                  <Progress value={prediction.confidence * 100} className="w-full h-3" />
                  <span className="font-semibold text-foreground">
                    {Math.round(prediction.confidence * 100)}%
                  </span>
                </div>
                {prediction.additionalCategories && prediction.additionalCategories.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-sm font-medium text-muted-foreground">Additional Categories</h3>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {prediction.additionalCategories.map((cat, i) => (
                        <Badge key={i} variant="secondary">{cat}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        <EcoTips category={prediction.category} />
      </div>
    );
  };

  return (
    <Card className="w-full max-w-4xl bg-card/50 backdrop-blur-lg border-2 border-primary/10 shadow-xl rounded-2xl overflow-hidden">
      <CardContent className="p-4 sm:p-6">
        <div className="grid w-full grid-cols-2 gap-2 mb-6">
          <Button variant={mode === 'upload' ? 'default' : 'outline'} onClick={() => { setMode('upload'); resetState();}}>
            <Upload className="w-4 h-4 mr-2" /> Upload Image
          </Button>
          <Button variant={mode === 'camera' ? 'default' : 'outline'} onClick={() => setMode('camera')}>
            <Camera className="w-4 h-4 mr-2" /> Use Camera
          </Button>
        </div>
        
        <div className="aspect-video w-full flex items-center justify-center bg-muted/30 rounded-lg overflow-hidden relative border-dashed border-2 border-muted">
          {imagePreview && (
            <img src={imagePreview} alt="Selected waste" className="w-full h-full object-contain" />
          )}
          {mode === 'camera' && !imagePreview && (
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
          )}
          {!imagePreview && mode === 'upload' && (
            <div className="text-center text-muted-foreground">
              <ImageIcon className="w-12 h-12 mx-auto" />
              <p className="mt-2">Image preview will appear here</p>
            </div>
          )}
           {!imagePreview && mode === 'camera' && (
            <div className="absolute inset-0 flex items-center justify-center text-white bg-black/20">
              <p>Camera is active</p>
            </div>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-4">
          {mode === 'camera' ? (
            <Button size="lg" className="w-full" onClick={captureImage} disabled={!!imagePreview}>
              <Camera className="mr-2" /> Capture
            </Button>
          ) : (
            <>
              <Button size="lg" className="w-full" onClick={() => fileInputRef.current?.click()}>
                <Upload className="mr-2" /> Choose File
              </Button>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
            </>
          )}

          <Button size="lg" variant="secondary" className="w-full" onClick={clearImage} disabled={!imagePreview && mode !== 'camera'}>
            <X className="mr-2" /> Clear
          </Button>
        </div>

        <div className="mt-6">
          <Button size="lg" onClick={handleClassify} disabled={!imagePreview || isLoading} className="w-full font-bold text-lg py-7">
            {isLoading ? (
              <Loader2 className="mr-2 h-6 w-6 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-6 w-6" />
            )}
            {isLoading ? 'Analyzing...' : 'Classify Waste'}
          </Button>
        </div>
        
        {(isLoading || prediction) && (
          <div className="mt-8 pt-8 border-t border-muted flex justify-center">
            {isLoading && (
              <div className="text-center space-y-4 text-muted-foreground">
                <Loader2 className="w-12 h-12 mx-auto animate-spin text-primary" />
                <p className="font-semibold">Our AI is analyzing your image...</p>
                <p className="text-sm">This may take a moment.</p>
              </div>
            )}
            {renderResult()}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

    