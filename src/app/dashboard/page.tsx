
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Home, Trash2, Award, CloudOff, Flame, Star, History, Clock } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import Image from 'next/image';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { getWasteIcon } from '@/components/icons';
import { EcoTips } from '@/components/eco-tips';
import { Separator } from '@/components/ui/separator';
import { formatDistanceToNow } from 'date-fns';
import { enUS, hi } from 'date-fns/locale';
import { ScrollArea } from '@/components/ui/scroll-area';

type ScanHistoryItem = {
  category: string;
  confidence: number;
  additionalCategories?: string[];
  timestamp: string;
  image: string;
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

function ScanDetailDialog({ item, children }: { item: ScanHistoryItem, children: React.ReactNode }) {
    const { t } = useTranslation();
    const Icon = getWasteIcon(item.category);
    const translatedCategory = t(`categories.${item.category.toLowerCase()}`, item.category);
    const translatedAdditionalCategories = item.additionalCategories?.map(cat => t(`categories.${cat.toLowerCase()}`, cat)) || [];

    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{t('dashboard.scan_details')}</DialogTitle>
                </DialogHeader>
                <ScrollArea className="max-h-[70vh] pr-6">
                    <div className="grid md:grid-cols-2 gap-6 pt-4">
                        <div className="relative aspect-square rounded-lg overflow-hidden border">
                            <Image src={item.image} alt={translatedCategory} fill={true} objectFit="contain" />
                        </div>
                        <div className="space-y-6">
                            <Card>
                                <CardContent className="p-4">
                                <div className="flex items-center gap-4">
                                        <div className="flex-shrink-0 p-3 bg-primary/10 rounded-full">
                                            <Icon className="w-8 h-8 text-primary" />
                                        </div>
                                        <div className="flex-1">
                                            <h2 className="text-2xl font-bold">{translatedCategory}</h2>
                                            <p className="text-sm text-muted-foreground">{t('waste_classifier.confidence_score')}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Progress value={item.confidence * 100} className="w-full h-2" />
                                                <span className="font-semibold text-foreground text-sm">
                                                    {Math.round(item.confidence * 100)}%
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    {translatedAdditionalCategories.length > 0 && (
                                        <div className="mt-4">
                                            <h3 className="text-sm font-medium text-muted-foreground">{t('waste_classifier.additional_categories')}</h3>
                                            <div className="flex flex-wrap gap-2 mt-2">
                                            {translatedAdditionalCategories.map((cat, i) => (
                                                <Badge key={i} variant="secondary">{cat}</Badge>
                                            ))}
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                            <EcoTips category={item.category} />
                        </div>
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}

export default function DashboardPage() {
  const { t, i18n } = useTranslation();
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

  const getLocale = () => {
    const lang = i18n.language;
    if (lang === 'hi') return hi;
    // Marathi locale 'mr' is not supported by date-fns, so we fall back to English
    if (lang === 'mr') return enUS;
    return enUS;
  }
  
  const getBadgeDescription = (badge: (typeof BADGES)[0]) => {
    const badgeKey = `badges.${badge.name.replace(/\s+/g, '-').toLowerCase()}.description`;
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
  
  const recentHistory = [...userData.scanHistory].reverse().slice(0, 10);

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
            <Separator className="my-4" />
             <CardHeader>
                <CardTitle className="flex items-center gap-3">
                    <History /> {t('dashboard.recent_scans')}
                </CardTitle>
            </CardHeader>
            <CardContent>
                {recentHistory.length > 0 ? (
                  <div className="flex flex-col gap-4">
                    {recentHistory.map((item) => {
                      const Icon = getWasteIcon(item.category);
                      const translatedCategory = t(`categories.${item.category.toLowerCase()}`, item.category);
                      return (
                        <ScanDetailDialog key={item.timestamp} item={item}>
                          <button className="flex items-center w-full p-3 rounded-lg text-left transition-colors hover:bg-secondary">
                            <div className="relative aspect-square w-12 h-12 rounded-md overflow-hidden mr-4 border">
                                <Image src={item.image} alt={translatedCategory} fill={true} objectFit="cover" />
                            </div>
                            <div className="flex-1">
                                <p className="font-semibold">{translatedCategory}</p>
                                <p className="text-sm text-muted-foreground flex items-center gap-1">
                                  <Clock className="w-3 h-3"/>
                                  {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true, locale: getLocale() })}
                                </p>
                            </div>
                            <div className="flex-shrink-0 p-2 bg-primary/10 rounded-full ml-4">
                                <Icon className="w-5 h-5 text-primary" />
                            </div>
                          </button>
                        </ScanDetailDialog>
                      );
                    })}
                  </div>
                ) : (
                     <div className="flex flex-col items-center justify-center py-12 text-muted-foreground text-center">
                        <History className="w-12 h-12" />
                        <p className="mt-4 font-semibold">{t('dashboard.no_history_title')}</p>
                        <p className="text-sm">{t('dashboard.no_history_description')}</p>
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
                  const BadgeIcon = Award;
                  const translationKey = `badges.${badge.name.replace(/\s+/g, '-').toLowerCase()}.name`;
                  const badgeName = t(translationKey);
                  
                  return (
                    <div key={badge.name} className={`flex items-center gap-4 p-3 rounded-lg ${isEarned ? 'bg-primary/10' : 'bg-secondary'}`}>
                      <div className={`p-2 rounded-full ${isEarned ? 'bg-primary/20 text-primary' : 'bg-muted-foreground/20 text-muted-foreground opacity-50'}`}>
                          <BadgeIcon className="w-6 h-6" />
                      </div>
                      <div className={`flex-1 min-w-0 ${!isEarned ? 'opacity-80' : ''}`}>
                        <h4 className="font-semibold break-words">{badgeName}</h4>
                        <p className={`text-xs ${isEarned ? 'text-muted-foreground' : 'text-foreground/80'}`}>{getBadgeDescription(badge)}</p>
                      </div>
                    </div>
                  )
              })}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
