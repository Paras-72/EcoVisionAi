"use client";

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Info, Upload, Sparkles, Recycle } from 'lucide-react';

export function HowItWorks() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2 bg-background/50">
          <Info className="w-4 h-4" />
          How It Works
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md bg-card/80 backdrop-blur-lg">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">How EcoVision AI Works</DialogTitle>
          <DialogDescription>
            A simple 3-step process to a cleaner planet.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="flex items-start gap-4">
            <div className="flex items-center justify-center flex-shrink-0 w-12 h-12 rounded-lg bg-primary/20 text-primary">
              <Upload className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold">1. Upload or Capture</h3>
              <p className="text-sm text-muted-foreground">
                Choose an image of a waste item from your device or use your camera to snap a photo.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex items-center justify-center flex-shrink-0 w-12 h-12 rounded-lg bg-primary/20 text-primary">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold">2. AI Analysis</h3>
              <p className="text-sm text-muted-foreground">
                Our powerful AI model analyzes the image to identify the type of waste in seconds.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex items-center justify-center flex-shrink-0 w-12 h-12 rounded-lg bg-primary/20 text-primary">
              <Recycle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold">3. Get Results & Tips</h3>
              <p className="text-sm text-muted-foreground">
                Receive an instant classification of the waste, along with helpful eco-friendly tips.
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
