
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
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

type Mode = 'upload' | 'camera';

export function WasteClassifier() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<ClassifyWasteOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<Mode>('upload');
  const [isDragging, setIsDragging] = useState(false);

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
      toast({ title: t('toast.camera_error.title'), description: t('toast.camera_error.description'), variant: "destructive" });
      setMode('upload');
    }
  };
  
  const processFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        resetState();
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
       toast({ title: t('toast.invalid_file.title'), description: t('toast.invalid_file.description'), variant: 'destructive' });
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };
  
  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (mode === 'upload') {
        setIsDragging(true);
    }
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };
  
  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    if(mode === 'camera') return;

    const file = event.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };


  const handleClassify = async () => {
    if (!imagePreview) {
      toast({ title: t('toast.no_image.title'), description: t('toast.no_image.description'), variant: 'destructive' });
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
        
        const scanItem = {
          ...result.data,
          timestamp: today.toISOString(),
          image: imagePreview,
        };
        
        userData.scanHistory.push(scanItem);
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
      toast({ title: t('toast.prediction_failed.title'), description: result.error, variant: 'destructive' });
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
    const translatedCategory = t(`categories.${prediction.category.toLowerCase()}`, prediction.category);
    const translatedAdditionalCategories = prediction.additionalCategories?.map(cat => t(`categories.${cat.toLowerCase()}`, cat)) || [];
    
    return (
      <div className="w-full space-y-6 animate-fade-in">
        <Card className="w-full bg-card/80 backdrop-blur-sm border-primary/20 shadow-lg">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="flex-shrink-0 p-4 bg-primary/10 rounded-full">
                <Icon className="w-12 h-12 text-primary" />
              </div>
              <div className="flex-1 w-full text-center sm:text-left">
                <h2 className="text-3xl font-bold font-poppins text-foreground">{translatedCategory}</h2>
                <p className="text-sm text-muted-foreground">{t('waste_classifier.confidence_score')}</p>
                <div className="flex items-center gap-2 mt-2">
                  <Progress value={prediction.confidence * 100} className="w-full h-2" />
                  <span className="font-semibold text-foreground text-sm">
                    {Math.round(prediction.confidence * 100)}%
                  </span>
                </div>
                {prediction.additionalCategories && prediction.additionalCategories.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-sm font-medium text-muted-foreground">{t('waste_classifier.additional_categories')}</h3>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {translatedAdditionalCategories.map((cat, i) => (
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
    <Card className="w-full max-w-4xl bg-card/60 backdrop-blur-xl border shadow-2xl shadow-primary/10 rounded-2xl overflow-hidden">
      <CardContent className="p-4 sm:p-6">
        <div className="grid w-full grid-cols-2 gap-2 mb-6 rounded-lg bg-secondary/30 p-1">
          <Button variant={mode === 'upload' ? 'secondary' : 'ghost'} className="shadow-none" onClick={() => { setMode('upload'); resetState();}}>
            <Upload className="w-4 h-4 mr-2" /> {t('waste_classifier.upload_image')}
          </Button>
          <Button variant={mode === 'camera' ? 'secondary' : 'ghost'} className="shadow-none" onClick={() => setMode('camera')}>
            <Camera className="w-4 h-4 mr-2" /> {t('waste_classifier.use_camera')}
          </Button>
        </div>
        
        <div
            className={cn(
                "aspect-video w-full flex items-center justify-center bg-muted/20 rounded-lg overflow-hidden relative border-dashed border-2 transition-colors",
                isDragging ? "border-primary" : "border-muted"
            )}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
          {imagePreview && (
            <img src={imagePreview} alt={t('waste_classifier.image_alt')} className="w-full h-full object-contain" />
          )}
          {mode === 'camera' && !imagePreview && (
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
          )}
          {!imagePreview && mode === 'upload' && (
            <div className="text-center text-muted-foreground p-8 pointer-events-none">
              <ImageIcon className="w-12 h-12 mx-auto text-muted-foreground/50" />
               <p className="mt-4 font-semibold">
                {isDragging ? t('waste_classifier.drop_file') : t('waste_classifier.drag_drop_or_click')}
              </p>
              <p className="text-sm text-muted-foreground/80 mt-1">{t('waste_classifier.image_preview_placeholder')}</p>
            </div>
          )}
           {!imagePreview && mode === 'camera' && (
            <div className="absolute inset-0 flex items-center justify-center text-white bg-black/20">
              <p>{t('waste_classifier.camera_active')}</p>
            </div>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-4">
          {mode === 'camera' ? (
            <Button size="lg" className="w-full" onClick={captureImage} disabled={!!imagePreview}>
              <Camera className="mr-2" /> {t('waste_classifier.capture')}
            </Button>
          ) : (
            <>
              <Button size="lg" className="w-full" onClick={() => fileInputRef.current?.click()} disabled={!!imagePreview}>
                <Upload className="mr-2" /> {t('waste_classifier.choose_file')}
              </Button>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
            </>
          )}

          <Button size="lg" variant="outline" className="w-full" onClick={clearImage} disabled={!imagePreview && mode !== 'camera'}>
            <X className="mr-2" /> {t('waste_classifier.clear')}
          </Button>
        </div>

        <div className="mt-4">
          <Button size="lg" onClick={handleClassify} disabled={!imagePreview || isLoading} className="w-full font-bold text-lg py-7 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20">
            {isLoading ? (
              <Loader2 className="mr-2 h-6 w-6 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-6 w-6" />
            )}
            {isLoading ? t('waste_classifier.analyzing') : t('waste_classifier.classify_waste')}
          </Button>
        </div>
        
        {(isLoading || prediction) && (
          <div className="mt-8 pt-8 border-t flex justify-center">
            {isLoading && (
              <div className="text-center space-y-4 text-muted-foreground animate-fade-in">
                <Loader2 className="w-12 h-12 mx-auto animate-spin text-primary" />
                <p className="font-semibold text-foreground">{t('waste_classifier.loading_message')}</p>
                <p className="text-sm">{t('waste_classifier.loading_submessage')}</p>
              </div>
            )}
            {renderResult()}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
