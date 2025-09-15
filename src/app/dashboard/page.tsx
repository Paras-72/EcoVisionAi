
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Home, Trash2, Award, CloudOff, Flame, Star } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';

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

const IMPACT_FACTORS: Record<string, { co2: number; water: number }> = {
  Plastic: { co2: 1.5, water: 25 },
  Paper: { co2: 0.9, water: 10 },
  Metal: { co2: 5, water: 100 },
  'E-waste': { co2: 20, water: 200 },
  Organic: { co2: -0.5, water: 5 }, 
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
    { name: 'First Scan', threshold: 1, type: 'scans' },
    { name: 'Recycle Rookie', threshold: 10, type: 'scans' },
    { name: 'Eco-Warrior', threshold: 50, type: 'scans' },
    { name: 'Scan-Superstar', threshold: 100, type: 'scans' },
    { name: 'Classification King', threshold: 250, type: 'scans' },
    { name: 'Point Collector', threshold: 100, type: 'points' },
    { name: 'Points Pro', threshold: 500, type: 'points' },
    { name: 'Points Master', threshold: 1000, type: 'points' },
    { name: 'Eco-Legend', threshold: 2500, type: 'points' },
    { name: 'Point Tycoon', threshold: 5000, type: 'points' },
    { name: 'Weekly Streak', threshold: 7, type: 'streak' },
    { name: 'Monthly Streak', threshold: 30, type: 'streak' },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#ff4d4d'];

export default function DashboardPage() {
  const { t } = useTranslation();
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
  
  const getBadgeDescription = (badgeName: string) => {
    const badge = BADGES.find(b => b.name === badgeName);
    if (!badge) return '';
    const badgeKey = `badges.${badgeName.replace(/\s+/g, '-').toLowerCase()}.description`;
    const translation = t(badgeKey);
    // A simple check to see if the key was returned instead of a value
    if (translation === badgeKey || !translation) {
        if (badge.type === 'scans') {
            return `Classified ${badge.threshold} items!`;
        } else if (badge.type === 'points') {
            return `Earned ${badge.threshold} Eco-Points!`;
        } else if (badge.type === 'streak') {
            return `Maintained a ${badge.threshold}-day streak!`;
        }
    }
    return translation;
  }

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
    name: t(`categories.${name.toLowerCase()}`, name),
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
      if (badge.type === 'scans') {
        return totalScans;
      }
      if (badge.type === 'points') {
        return userData.ecoPoints;
      }
      if (badge.type === 'streak') {
          return userData.streak.count;
      }
      return 0;
  }
  
  const sortedBadges = [...BADGES].sort((a, b) => {
    const aIsEarned = getBadgeProgress(a) >= a.threshold;
    const bIsEarned = getBadgeProgress(b) >= b.threshold;
    return (bIsEarned ? 1 : 0) - (aIsEarned ? 1 : 0);
  });

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-background via-secondary to-background p-4 sm:p-6 md:p-8">
       <header className="z-10 w-full max-w-7xl mx-auto flex justify-between items-center py-4 px-2">
        <div className="flex items-center gap-3">
            <Trash2 className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground tracking-tighter">
                {t('dashboard.title')}
            </h1>
        </div>
        <Button asChild variant="outline" className="gap-2 bg-background/50">
            <Link href="/">
                <Home className="w-4 h-4"/>
                {t('dashboard.back_to_home')}
            </Link>
        </Button>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto mt-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{t('dashboard.total_items_scanned')}</CardTitle>
                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{totalScans}</div>
                    <p className="text-xs text-muted-foreground">{t('dashboard.keep_up_work')}</p>
                </CardContent>
            </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{t('dashboard.eco_points')}</CardTitle>
                    <Star className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{userData.ecoPoints}</div>
                    <p className="text-xs text-muted-foreground">{t('dashboard.earn_points_per_scan')}</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{t('dashboard.daily_streak')}</CardTitle>
                    <Flame className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{userData.streak.count} {userData.streak.count === 1 ? t('dashboard.day') : t('dashboard.days')}</div>
                    <p className="text-xs text-muted-foreground">{t('dashboard.scan_every_day')}</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{t('dashboard.co2_saved')}</CardTitle>
                    <CloudOff className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{totalImpact.co2.toFixed(2)} kg</div>
                    <p className="text-xs text-muted-foreground">{t('dashboard.from_recycling_efforts')}</p>
                </CardContent>
            </Card>
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>{t('dashboard.category_breakdown')}</CardTitle>
            </CardHeader>
            <CardContent>
              {totalScans > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="40%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      nameKey="name"
                      label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ paddingTop: 20 }}/>
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
                    <p>{t('dashboard.no_data_yet')}</p>
                    <p>{t('dashboard.start_classifying')}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('dashboard.eco_badges')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {sortedBadges.map((badge) => {
                  const progress = getBadgeProgress(badge);
                  const isEarned = progress >= badge.threshold;
                  const BadgeIcon = Award; // All badges use Award for now
                  return (
                    <div key={badge.name} className={`flex items-center gap-4 p-3 rounded-lg ${isEarned ? 'bg-primary/10' : 'bg-secondary'}`}>
                      <div className={`p-2 rounded-full ${isEarned ? 'bg-primary/20 text-primary' : 'bg-muted-foreground/20 text-muted-foreground opacity-50'}`}>
                          <BadgeIcon className="w-6 h-6" />
                      </div>
                      <div className={`flex-1 min-w-0 ${!isEarned ? 'opacity-80' : ''}`}>
                        <h4 className="font-semibold break-words">{t(`badges.${badge.name.replace(/\s+/g, '-').toLowerCase()}.name`)}</h4>
                        <p className={`text-xs ${isEarned ? 'text-muted-foreground' : 'text-foreground/80'}`}>{getBadgeDescription(badge.name)}</p>
                      </div>
                    </div>
                  )
              })}
            </CardContent>
          </Card>
        </div>
        <div className="mt-8 text-center">
            <Button variant="destructive" onClick={clearHistory}>{t('dashboard.clear_history')}</Button>
        </div>
      </main>
    </div>
  );
}
