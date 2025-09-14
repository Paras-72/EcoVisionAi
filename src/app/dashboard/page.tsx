
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Home, Trash2, Award, Droplets, CloudOff, Flame, Star } from 'lucide-react';
import Link from 'next/link';
import { differenceInCalendarDays } from 'date-fns';

type ScanHistoryItem = {
  category: string;
  timestamp: string;
};

type UserData = {
    scanHistory: ScanHistoryItem[];
    ecoPoints: number;
    streak: {
        count: number;
        lastScanDate: string | null;
    }
}

type CategoryData = {
  name: string;
  value: number;
};

// Simplified environmental impact calculations
const IMPACT_FACTORS: Record<string, { co2: number; water: number }> = {
  Plastic: { co2: 1.5, water: 25 },
  Paper: { co2: 0.9, water: 10 },
  Metal: { co2: 5, water: 100 },
  'E-waste': { co2: 20, water: 200 },
  Organic: { co2: -0.5, water: 5 }, // Composting can sequester carbon
  Recyclable: { co2: 1.2, water: 20 },
  default: { co2: 0.1, water: 1 },
};

const getImpact = (category: string) => {
  const normalizedCategory = Object.keys(IMPACT_FACTORS).find((key) =>
    category.toLowerCase().includes(key.toLowerCase())
  );
  return IMPACT_FACTORS[normalizedCategory || 'default'];
};


const BADGES = [
  { name: 'First Scan', icon: Award, threshold: 1, type: 'scans', description: "You've started your journey!" },
  { name: 'Recycle Rookie', icon: Award, threshold: 10, type: 'scans', description: '10 items classified!' },
  { name: 'Eco-Warrior', icon: Award, threshold: 50, type: 'scans', description: '50 items contributing to a cleaner planet!' },
  { name: 'Point Collector', icon: Star, threshold: 100, type: 'points', description: 'Earned 100 Eco-Points!'},
  { name: 'Points Pro', icon: Star, threshold: 500, type: 'points', description: 'Reached 500 Eco-Points! Keep it up!'},
  { name: 'Points Master', icon: Star, threshold: 1000, type: 'points', description: '1000 Eco-Points! You are a true champion!'},
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#ff4d4d'];

export default function DashboardPage() {
  const [userData, setUserData] = useState<UserData>({ scanHistory: [], ecoPoints: 0, streak: { count: 0, lastScanDate: null }});
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    try {
      const storedData = JSON.parse(localStorage.getItem('userData') || 'null');
      if (storedData) {
        setUserData(storedData);
      }
    } catch (error) {
      console.error('Failed to parse user data from localStorage', error);
      setUserData({ scanHistory: [], ecoPoints: 0, streak: { count: 0, lastScanDate: null }});
    }
  }, []);

  const clearHistory = () => {
    localStorage.removeItem('userData');
    setUserData({ scanHistory: [], ecoPoints: 0, streak: { count: 0, lastScanDate: null }});
  };

  if (!isClient) {
    return null; // Don't render server-side
  }

  const totalScans = userData.scanHistory.length;

  const categoryCounts = userData.scanHistory.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData: CategoryData[] = Object.entries(categoryCounts).map(([name, value]) => ({
    name,
    value,
  }));

  const totalImpact = userData.scanHistory.reduce(
    (acc, item) => {
      const impact = getImpact(item.category);
      acc.co2 += impact.co2;
      acc.water += impact.water;
      return acc;
    },
    { co2: 0, water: 0 }
  );
  
  const getBadgeProgress = (badge: (typeof BADGES)[0]) => {
      if (badge.type === 'scans') return totalScans;
      if (badge.type === 'points') return userData.ecoPoints;
      return 0;
  }

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-background via-secondary to-background p-4 sm:p-6 md:p-8">
       <header className="z-10 w-full max-w-7xl mx-auto flex justify-between items-center py-4 px-2">
        <div className="flex items-center gap-3">
            <Trash2 className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground tracking-tighter">
                Your Dashboard
            </h1>
        </div>
        <Button asChild variant="outline" className="gap-2 bg-background/50">
            <Link href="/">
                <Home className="w-4 h-4"/>
                Back to Home
            </Link>
        </Button>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto mt-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Items Scanned</CardTitle>
                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{totalScans}</div>
                    <p className="text-xs text-muted-foreground">Keep up the great work!</p>
                </CardContent>
            </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Eco-Points</CardTitle>
                    <Star className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{userData.ecoPoints}</div>
                    <p className="text-xs text-muted-foreground">Earn 10 points for every scan!</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Daily Streak</CardTitle>
                    <Flame className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{userData.streak.count} {userData.streak.count === 1 ? 'Day' : 'Days'}</div>
                    <p className="text-xs text-muted-foreground">Scan every day to keep it going!</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">CO₂ Saved (Estimated)</CardTitle>
                    <CloudOff className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{totalImpact.co2.toFixed(2)} kg</div>
                    <p className="text-xs text-muted-foreground">From your recycling efforts.</p>
                </CardContent>
            </Card>
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Category Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              {totalScans > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      nameKey="name"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
                    <p>No data yet.</p>
                    <p>Start classifying items to see your stats!</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Eco Badges</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {BADGES.map((badge) => {
                  const progress = getBadgeProgress(badge);
                  const isEarned = progress >= badge.threshold;
                  return (
                    <div key={badge.name} className={`flex items-center gap-4 p-3 rounded-lg ${isEarned ? 'bg-primary/10' : 'bg-muted/50 opacity-50'}`}>
                      <div className={`p-2 rounded-full ${isEarned ? 'bg-primary/20 text-primary' : 'bg-muted-foreground/20 text-muted-foreground'}`}>
                          <badge.icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-semibold">{badge.name}</h4>
                        <p className="text-xs text-muted-foreground">{badge.description}</p>
                      </div>
                    </div>
                  )
              })}
            </CardContent>
          </Card>
        </div>
        <div className="mt-8 text-center">
            <Button variant="destructive" onClick={clearHistory}>Clear My History</Button>
        </div>
      </main>
    </div>
  );
}

    