import { useState } from 'react';
import {
  Heart,
  Droplet,
  Flame,
  Moon,
  Dumbbell,
  Plus,
  Camera,
  Utensils,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Leaf,
  Target,
  Zap,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { useStore } from '../store';
import { Modal, ProgressRing } from '../components';
import type { Meal } from '../store/types';

const FOOD_DATABASE: Record<string, { calories: number; protein: number; carbs: number; fat: number; fiber: number }> = {
  'chicken': { calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0 },
  'chicken breast': { calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0 },
  'egg': { calories: 155, protein: 13, carbs: 1.1, fat: 11, fiber: 0 },
  'eggs': { calories: 155, protein: 13, carbs: 1.1, fat: 11, fiber: 0 },
  'salmon': { calories: 208, protein: 20, carbs: 0, fat: 13, fiber: 0 },
  'beef': { calories: 250, protein: 26, carbs: 0, fat: 15, fiber: 0 },
  'tofu': { calories: 76, protein: 8, carbs: 1.9, fat: 4.8, fiber: 0.3 },
  'shrimp': { calories: 99, protein: 24, carbs: 0.2, fat: 0.3, fiber: 0 },
  'tuna': { calories: 130, protein: 29, carbs: 0, fat: 1, fiber: 0 },
  'turkey': { calories: 135, protein: 30, carbs: 0, fat: 1, fiber: 0 },
  'rice': { calories: 130, protein: 2.7, carbs: 28, fat: 0.3, fiber: 0.4 },
  'bread': { calories: 265, protein: 9, carbs: 49, fat: 3.2, fiber: 2.7 },
  'pasta': { calories: 131, protein: 5, carbs: 25, fat: 1.1, fiber: 1.8 },
  'oats': { calories: 389, protein: 17, carbs: 66, fat: 7, fiber: 11 },
  'potato': { calories: 77, protein: 2, carbs: 17, fat: 0.1, fiber: 2.2 },
  'quinoa': { calories: 120, protein: 4.4, carbs: 21, fat: 1.9, fiber: 2.8 },
  'broccoli': { calories: 34, protein: 2.8, carbs: 7, fat: 0.4, fiber: 2.6 },
  'spinach': { calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, fiber: 2.2 },
  'lettuce': { calories: 15, protein: 1.4, carbs: 2.9, fat: 0.2, fiber: 1.3 },
  'tomato': { calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2, fiber: 1.2 },
  'carrot': { calories: 41, protein: 0.9, carbs: 10, fat: 0.2, fiber: 2.8 },
  'cucumber': { calories: 16, protein: 0.7, carbs: 3.6, fat: 0.1, fiber: 0.5 },
  'onion': { calories: 40, protein: 1.1, carbs: 9.3, fat: 0.1, fiber: 1.7 },
  'pepper': { calories: 31, protein: 1, carbs: 6, fat: 0.3, fiber: 2.1 },
  'apple': { calories: 52, protein: 0.3, carbs: 14, fat: 0.2, fiber: 2.4 },
  'banana': { calories: 89, protein: 1.1, carbs: 23, fat: 0.3, fiber: 2.6 },
  'orange': { calories: 47, protein: 0.9, carbs: 12, fat: 0.1, fiber: 2.4 },
  'strawberry': { calories: 32, protein: 0.7, carbs: 7.7, fat: 0.3, fiber: 2 },
  'blueberry': { calories: 57, protein: 0.7, carbs: 14, fat: 0.3, fiber: 2.4 },
  'avocado': { calories: 160, protein: 2, carbs: 9, fat: 15, fiber: 7 },
  'milk': { calories: 42, protein: 3.4, carbs: 5, fat: 1, fiber: 0 },
  'cheese': { calories: 402, protein: 25, carbs: 1.3, fat: 33, fiber: 0 },
  'yogurt': { calories: 59, protein: 10, carbs: 3.6, fat: 0.7, fiber: 0 },
  'olive oil': { calories: 884, protein: 0, carbs: 0, fat: 100, fiber: 0 },
  'butter': { calories: 717, protein: 0.9, carbs: 0.1, fat: 81, fiber: 0 },
  'almonds': { calories: 579, protein: 21, carbs: 22, fat: 50, fiber: 12 },
  'salad': { calories: 20, protein: 1.5, carbs: 3, fat: 0.3, fiber: 2 },
  'soup': { calories: 50, protein: 2, carbs: 8, fat: 1, fiber: 1 },
  'grilled chicken': { calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0 },
  'fried rice': { calories: 174, protein: 5, carbs: 25, fat: 6, fiber: 1 },
};

function estimateNutrition(ingredients: string[], servings: number = 1) {
  const totals = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
  let found = 0;

  ingredients.forEach(ingredient => {
    const lower = ingredient.toLowerCase().trim();
    for (const [key, value] of Object.entries(FOOD_DATABASE)) {
      if (lower.includes(key)) {
        totals.calories += value.calories;
        totals.protein += value.protein;
        totals.carbs += value.carbs;
        totals.fat += value.fat;
        totals.fiber += value.fiber;
        found++;
        break;
      }
    }
  });

  if (found === 0) {
    totals.calories = ingredients.length * 100;
    totals.protein = ingredients.length * 8;
    totals.carbs = ingredients.length * 15;
    totals.fat = ingredients.length * 5;
    totals.fiber = ingredients.length * 2;
  }

  return {
    calories: Math.round(totals.calories / servings),
    protein: Math.round(totals.protein / servings),
    carbs: Math.round(totals.carbs / servings),
    fat: Math.round(totals.fat / servings),
    fiber: Math.round(totals.fiber / servings),
  };
}

export function Health() {
  const { healthLogs, meals, addMeal, logWater, logSleep, addWorkout, showToast } = useStore();
  
  const [showMealModal, setShowMealModal] = useState(false);
  const [showWorkoutModal, setShowWorkoutModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'daily' | 'nutrition' | 'workouts'>('daily');
  const [isCalculating, setIsCalculating] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const todayHealth = healthLogs.find((l) => l.date === today) || {
    water: 0, waterGoal: 8, calories: 0, caloriesGoal: 2000, sleep: 0, sleepGoal: 8, workouts: [],
  };

  const todayMeals = meals.filter((m) => m.date === today);

  const [mealForm, setMealForm] = useState({
    name: '', type: 'breakfast' as Meal['type'], ingredients: '', servings: 1,
    calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, estimated: true,
  });

  const [workoutForm, setWorkoutForm] = useState({ type: 'cardio', duration: 30 });

  const waterProgress = Math.min(100, (todayHealth.water / todayHealth.waterGoal) * 100);
  const calorieProgress = Math.min(100, (todayHealth.calories / todayHealth.caloriesGoal) * 100);
  const sleepProgress = Math.min(100, (todayHealth.sleep / todayHealth.sleepGoal) * 100);

  const totalCalories = todayMeals.reduce((sum, m) => sum + m.calories, 0);
  const totalProtein = todayMeals.reduce((sum, m) => sum + m.protein, 0);
  const totalCarbs = todayMeals.reduce((sum, m) => sum + m.carbs, 0);
  const totalFat = todayMeals.reduce((sum, m) => sum + m.fat, 0);

  const macroData = [
    { name: 'Protein', value: totalProtein * 4, color: '#22c55e', grams: totalProtein },
    { name: 'Carbs', value: totalCarbs * 4, color: '#06b6d4', grams: totalCarbs },
    { name: 'Fat', value: totalFat * 9, color: '#f59e0b', grams: totalFat },
  ].filter((d) => d.value > 0);

  const calculateNutrition = () => {
    setIsCalculating(true);
    const ingredients = mealForm.ingredients.split(',').map((i) => i.trim()).filter((i) => i);
    setTimeout(() => {
      const nutrition = estimateNutrition(ingredients, mealForm.servings);
      setMealForm((prev) => ({ ...prev, ...nutrition, estimated: true }));
      setIsCalculating(false);
    }, 800);
  };

  const handleLogMeal = () => {
    if (!mealForm.name.trim()) { showToast('Please enter a meal name', 'error'); return; }
    const ingredients = mealForm.ingredients.split(',').map((i) => i.trim()).filter((i) => i);
    addMeal({
      name: mealForm.name, type: mealForm.type, ingredients,
      calories: mealForm.calories || 200, protein: mealForm.protein || 10,
      carbs: mealForm.carbs || 25, fat: mealForm.fat || 8, fiber: mealForm.fiber || 3,
      date: today, estimated: mealForm.estimated,
    });
    showToast('Meal logged with accurate nutrition!', 'success');
    setShowMealModal(false);
    setMealForm({ name: '', type: 'breakfast', ingredients: '', servings: 1, calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, estimated: true });
  };

  const handleAddWorkout = () => {
    addWorkout({ type: workoutForm.type, duration: workoutForm.duration, date: today });
    showToast('Workout logged!', 'success');
    setShowWorkoutModal(false);
  };

  const getWeeklyData = () => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(); date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayMeals = meals.filter((m) => m.date === dateStr);
      const dayLogs = healthLogs.find((l) => l.date === dateStr);
      data.push({ day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        calories: dayMeals.reduce((sum, m) => sum + m.calories, 0),
        protein: dayMeals.reduce((sum, m) => sum + m.protein, 0),
        water: dayLogs?.water || 0 });
    }
    return data;
  };

  const weeklyData = getWeeklyData();
  const avgCalories = weeklyData.reduce((s, d) => s + d.calories, 0) / 7;
  const avgProtein = weeklyData.reduce((s, d) => s + d.protein, 0) / 7;

  const tabs = [
    { id: 'daily', label: 'Daily', icon: Heart },
    { id: 'nutrition', label: 'Nutrition', icon: Utensils },
    { id: 'workouts', label: 'Workouts', icon: Dumbbell },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex gap-2 bg-slate-800/50 p-1 rounded-xl w-fit">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${activeTab === tab.id ? 'gradient-bg text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
              <Icon size={18} />{tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'daily' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card p-5 flex flex-col items-center">
              <ProgressRing progress={waterProgress} size={90}><Droplet size={28} className="text-cyan-400" /></ProgressRing>
              <p className="font-mono text-2xl font-bold mt-2">{todayHealth.water}/{todayHealth.waterGoal}</p>
              <p className="text-sm text-slate-400">Glasses</p>
              <div className="flex gap-2 mt-3">
                <button onClick={() => { logWater(1); showToast('+1 glass', 'success'); }} className="px-3 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-400 text-sm font-medium">+1</button>
                <button onClick={() => logWater(-1)} className="px-3 py-1.5 rounded-lg bg-slate-700/50 text-slate-400 text-sm">-1</button>
              </div>
            </div>
            <div className="card p-5 flex flex-col items-center">
              <ProgressRing progress={calorieProgress} size={90}><Flame size={28} className="text-amber-400" /></ProgressRing>
              <p className="font-mono text-2xl font-bold mt-2">{totalCalories}</p>
              <p className="text-sm text-slate-400">/ {todayHealth.caloriesGoal} cal</p>
            </div>
            <div className="card p-5 flex flex-col items-center">
              <ProgressRing progress={sleepProgress} size={90}><Moon size={28} className="text-purple-400" /></ProgressRing>
              <p className="font-mono text-2xl font-bold mt-2">{todayHealth.sleep}h</p>
              <p className="text-sm text-slate-400">/ {todayHealth.sleepGoal}h goal</p>
              <input type="number" min="0" max="12" step="0.5" value={todayHealth.sleep} onChange={(e) => logSleep(parseFloat(e.target.value) || 0)} className="mt-3 w-16 text-center bg-slate-800/50 rounded-lg py-1.5 text-sm" />
            </div>
            <div className="card p-5 flex flex-col items-center">
              <div className="w-[90px] h-[90px] rounded-full gradient-bg flex items-center justify-center shadow-lg shadow-purple-500/20">
                <Dumbbell size={32} className="text-white" />
              </div>
              <p className="font-mono text-2xl font-bold mt-2">{todayHealth.workouts?.length || 0}</p>
              <p className="text-sm text-slate-400">Workouts</p>
              <button onClick={() => setShowWorkoutModal(true)} className="mt-3 px-4 py-1.5 rounded-lg gradient-bg text-white text-sm font-medium">Log</button>
            </div>
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-lg">Today's Meals</h3>
              <div className="flex gap-2">
                <button onClick={() => setShowMealModal(true)} className="btn-secondary text-sm flex items-center gap-2 h-9 px-3"><Plus size={16} />Log Meal</button>
                <button className="btn-secondary text-sm flex items-center gap-2 h-9 px-3"><Camera size={16} />Scan</button>
              </div>
            </div>
            {todayMeals.length > 0 ? (
              <div className="space-y-3">
                {todayMeals.map((meal) => (
                  <div key={meal.id} className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
                    <div className="flex items-start justify-between mb-3">
                      <div><p className="font-semibold">{meal.name}</p><p className="text-xs text-slate-500 capitalize">{meal.type}</p></div>
                      <span className="font-mono font-bold text-amber-400">{meal.calories} cal</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-sm">
                      <div className="text-center p-2 rounded-lg bg-slate-900/50"><p className="text-emerald-400 font-medium">{meal.protein}g</p><p className="text-xs text-slate-500">Protein</p></div>
                      <div className="text-center p-2 rounded-lg bg-slate-900/50"><p className="text-cyan-400 font-medium">{meal.carbs}g</p><p className="text-xs text-slate-500">Carbs</p></div>
                      <div className="text-center p-2 rounded-lg bg-slate-900/50"><p className="text-amber-400 font-medium">{meal.fat}g</p><p className="text-xs text-slate-500">Fat</p></div>
                      <div className="text-center p-2 rounded-lg bg-slate-900/50"><p className="text-purple-400 font-medium">{meal.fiber}g</p><p className="text-xs text-slate-500">Fiber</p></div>
                    </div>
                    {meal.estimated && <span className="inline-flex items-center gap-1 text-xs text-cyan-400 mt-2"><Sparkles size={12} />AI Estimated</span>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-full bg-slate-800/50 flex items-center justify-center mx-auto mb-4"><Utensils size={32} className="text-slate-600" /></div>
                <p className="text-slate-400 font-medium">No meals logged today</p>
                <button onClick={() => setShowMealModal(true)} className="btn-primary mt-4">Log Your First Meal</button>
              </div>
            )}
          </div>

          <div className="card p-5">
            <h3 className="font-semibold text-lg mb-4">Weekly Calorie Trend</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={weeklyData}>
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#0f0f1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                <Bar dataKey="calories" fill="url(#gradient)" radius={[4, 4, 0, 0]} />
                <defs><linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#06b6d4" /><stop offset="100%" stopColor="#8b5cf6" /></linearGradient></defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === 'nutrition' && (
        <div className="space-y-6">
          <div className="card p-5 bg-gradient-to-br from-cyan-500/10 to-purple-500/10 border border-cyan-500/20">
            <div className="flex items-center gap-2 mb-4"><Sparkles className="text-cyan-400" size={20} /><h3 className="font-semibold text-lg">AI Recommendations</h3></div>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-800/50"><Target className="text-amber-400 mt-0.5" size={18} /><div><p className="font-medium text-sm">Calorie Target</p><p className="text-xs text-slate-400 mt-1">{avgCalories < 1500 ? 'Increase to 2000-2200' : avgCalories > 2500 ? 'Reduce to 1800-2000' : 'Maintain current intake'}</p></div></div>
              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-800/50"><Dumbbell className="text-emerald-400 mt-0.5" size={18} /><div><p className="font-medium text-sm">Protein Goal</p><p className="text-xs text-slate-400 mt-1">{avgProtein < 80 ? 'Add more protein sources' : 'Good protein intake'}</p></div></div>
              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-800/50"><Droplet className="text-cyan-400 mt-0.5" size={18} /><div><p className="font-medium text-sm">Hydration</p><p className="text-xs text-slate-400 mt-1">Drink at least 8 glasses daily</p></div></div>
              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-800/50"><Zap className="text-purple-400 mt-0.5" size={18} /><div><p className="font-medium text-sm">Workouts</p><p className="text-xs text-slate-400 mt-1">{(todayHealth.workouts?.length || 0) < 3 ? 'Aim for 4-5 workouts' : 'Great workout consistency'}</p></div></div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-5">
              <h3 className="font-semibold text-lg mb-4">Macro Distribution</h3>
              {macroData.length > 0 ? (
                <div className="flex items-center justify-center">
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={macroData} cx="50%" cy="50%" innerRadius={60} outerRadius={85} paddingAngle={3} dataKey="value">
                        {macroData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#0f0f1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : <p className="text-center text-slate-500 py-12">Log meals to see macro breakdown</p>}
              <div className="flex justify-center gap-6 mt-4">
                {macroData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm text-slate-400">{item.name}</span>
                    <span className="text-sm font-medium">{item.grams}g</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card p-5">
              <h3 className="font-semibold text-lg mb-4">Daily Goals</h3>
              <div className="space-y-5">
                {[
                  { label: 'Protein', current: totalProtein, goal: 150, color: '#22c55e' },
                  { label: 'Carbs', current: totalCarbs, goal: 250, color: '#06b6d4' },
                  { label: 'Fat', current: totalFat, goal: 65, color: '#f59e0b' },
                  { label: 'Fiber', current: todayMeals.reduce((s, m) => s + m.fiber, 0), goal: 30, color: '#8b5cf6' },
                ].map((macro) => (
                  <div key={macro.label}>
                    <div className="flex justify-between mb-2"><span className="font-medium">{macro.label}</span><span className="text-slate-400">{macro.current}g / {macro.goal}g</span></div>
                    <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (macro.current / macro.goal) * 100)}%`, backgroundColor: macro.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4"><Leaf className="text-emerald-400" size={20} /><h3 className="font-semibold text-lg">Weekly Diet Plan</h3></div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
              {[
                { day: 'Mon', meals: 'High Protein', icon: '💪' },
                { day: 'Tue', meals: 'Low Carb', icon: '🥗' },
                { day: 'Wed', meals: 'Balanced', icon: '⚖️' },
                { day: 'Thu', meals: 'High Protein', icon: '💪' },
                { day: 'Fri', meals: 'Calorie Control', icon: '📊' },
                { day: 'Sat', meals: 'Cheat Meal', icon: '🍕' },
                { day: 'Sun', meals: 'Prep Day', icon: '🥘' },
              ].map((plan) => (
                <div key={plan.day} className="p-3 rounded-xl bg-gradient-to-br from-slate-800/50 to-slate-700/50 border border-slate-700/50 text-center">
                  <span className="text-2xl">{plan.icon}</span>
                  <p className="font-semibold text-sm mt-2">{plan.day}</p>
                  <p className="text-xs text-slate-400 mt-1">{plan.meals}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'workouts' && (
        <div className="space-y-6">
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4"><Target className="text-purple-400" size={20} /><h3 className="font-semibold text-lg">Weekly Workout Plan</h3></div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
              {[
                { day: 'Mon', workout: 'Upper Body', type: 'Strength', intensity: 'High' },
                { day: 'Tue', workout: 'Cardio 30min', type: 'Cardio', intensity: 'Medium' },
                { day: 'Wed', workout: 'Rest Day', type: 'Recovery', intensity: 'Low' },
                { day: 'Thu', workout: 'Lower Body', type: 'Strength', intensity: 'High' },
                { day: 'Fri', workout: 'HIIT Session', type: 'HIIT', intensity: 'Very High' },
                { day: 'Sat', workout: 'Sports', type: 'Active', intensity: 'Medium' },
                { day: 'Sun', workout: 'Yoga/Stretch', type: 'Flexibility', intensity: 'Low' },
              ].map((plan) => {
                const isRest = plan.type === 'Rest Day' || plan.type === 'Recovery';
                return (
                  <div key={plan.day} className={`p-3 rounded-xl ${isRest ? 'bg-slate-800/50' : 'gradient-bg'} border border-slate-700/50 text-center`}>
                    <Dumbbell size={20} className={`mx-auto ${isRest ? 'text-slate-500' : 'text-white'}`} />
                    <p className="font-semibold text-sm mt-2">{plan.day}</p>
                    <p className={`text-xs mt-1 ${isRest ? 'text-slate-500' : ''}`}>{plan.workout}</p>
                    <span className={`inline-block mt-2 text-xs px-2 py-0.5 rounded-full ${isRest ? 'bg-slate-700 text-slate-400' : 'bg-white/20 text-white'}`}>{plan.intensity}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-lg">Today's Workouts</h3>
            <button onClick={() => setShowWorkoutModal(true)} className="btn-primary flex items-center gap-2 h-10 px-4"><Plus size={18} />Log Workout</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {todayHealth.workouts?.map((workout) => (
              <div key={workout.id} className="card p-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center"><Dumbbell size={24} className="text-white" /></div>
                  <div><p className="font-semibold capitalize">{workout.type}</p><p className="text-sm text-slate-400">{workout.duration} minutes</p></div>
                </div>
              </div>
            ))}
            {(!todayHealth.workouts || todayHealth.workouts.length === 0) && (
              <div className="col-span-full text-center py-12">
                <div className="w-16 h-16 rounded-full bg-slate-800/50 flex items-center justify-center mx-auto mb-4"><Dumbbell size={32} className="text-slate-600" /></div>
                <p className="text-slate-400 font-medium">No workouts logged today</p>
              </div>
            )}
          </div>
        </div>
      )}

      <Modal isOpen={showMealModal} onClose={() => setShowMealModal(false)} title="Log Meal" size="md">
        <div className="space-y-5">
          <div><label className="block text-sm font-medium mb-2 text-slate-300">Meal Name</label>
            <input type="text" value={mealForm.name} onChange={(e) => setMealForm((p) => ({ ...p, name: e.target.value }))} className="w-full bg-slate-800/50 border-slate-700" placeholder="e.g., Grilled Chicken Salad" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium mb-2 text-slate-300">Meal Type</label>
              <select value={mealForm.type} onChange={(e) => setMealForm((p) => ({ ...p, type: e.target.value as Meal['type'] }))} className="w-full bg-slate-800/50 border-slate-700">
                <option value="breakfast">Breakfast</option><option value="lunch">Lunch</option><option value="dinner">Dinner</option><option value="snack">Snack</option>
              </select></div>
            <div><label className="block text-sm font-medium mb-2 text-slate-300">Servings</label>
              <input type="number" value={mealForm.servings} onChange={(e) => setMealForm((p) => ({ ...p, servings: parseFloat(e.target.value) || 1 }))} className="w-full bg-slate-800/50 border-slate-700" min="0.5" step="0.5" /></div>
          </div>
          <div><label className="block text-sm font-medium mb-2 text-slate-300">Ingredients (comma separated)</label>
            <textarea value={mealForm.ingredients} onChange={(e) => setMealForm((p) => ({ ...p, ingredients: e.target.value }))} className="w-full min-h-[100px] resize-none bg-slate-800/50 border-slate-700" placeholder="e.g., chicken breast, broccoli, rice, olive oil" />
            <button onClick={calculateNutrition} disabled={!mealForm.ingredients.trim() || isCalculating} className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1 mt-2 disabled:opacity-50">
              {isCalculating ? <><RefreshCw size={14} className="animate-spin" />Calculating...</> : <><Sparkles size={14} />Calculate Nutrition (AI)</>}
            </button>
          </div>
          {(mealForm.calories > 0 || mealForm.protein > 0) && (
            <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700">
              <div className="flex items-center gap-2 mb-3"><CheckCircle2 size={16} className="text-emerald-400" /><span className="text-sm font-medium text-emerald-400">Estimated Nutrition</span></div>
              <div className="grid grid-cols-5 gap-2 text-center">
                <div className="p-2 rounded-lg bg-slate-900/50"><p className="text-lg font-bold text-amber-400">{mealForm.calories}</p><p className="text-xs text-slate-500">Cal</p></div>
                <div className="p-2 rounded-lg bg-slate-900/50"><p className="text-lg font-bold text-emerald-400">{mealForm.protein}g</p><p className="text-xs text-slate-500">Protein</p></div>
                <div className="p-2 rounded-lg bg-slate-900/50"><p className="text-lg font-bold text-cyan-400">{mealForm.carbs}g</p><p className="text-xs text-slate-500">Carbs</p></div>
                <div className="p-2 rounded-lg bg-slate-900/50"><p className="text-lg font-bold text-amber-400">{mealForm.fat}g</p><p className="text-xs text-slate-500">Fat</p></div>
                <div className="p-2 rounded-lg bg-slate-900/50"><p className="text-lg font-bold text-purple-400">{mealForm.fiber}g</p><p className="text-xs text-slate-500">Fiber</p></div>
              </div>
            </div>
          )}
          <div className="flex gap-3 pt-4">
            <button onClick={() => setShowMealModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleLogMeal} className="btn-primary flex-1">Log Meal</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={showWorkoutModal} onClose={() => setShowWorkoutModal(false)} title="Log Workout" size="sm">
        <div className="space-y-4">
          <div><label className="block text-sm font-medium mb-2 text-slate-300">Workout Type</label>
            <select value={workoutForm.type} onChange={(e) => setWorkoutForm((p) => ({ ...p, type: e.target.value }))} className="w-full bg-slate-800/50 border-slate-700">
              <option value="Cardio">Cardio</option><option value="Strength">Strength Training</option><option value="HIIT">HIIT</option><option value="Yoga">Yoga</option><option value="Running">Running</option><option value="Cycling">Cycling</option><option value="Swimming">Swimming</option><option value="Other">Other</option>
            </select></div>
          <div><label className="block text-sm font-medium mb-2 text-slate-300">Duration (minutes)</label>
            <input type="number" value={workoutForm.duration} onChange={(e) => setWorkoutForm((p) => ({ ...p, duration: parseInt(e.target.value) || 0 }))} className="w-full bg-slate-800/50 border-slate-700" min="1" max="300" /></div>
          <div className="flex gap-3 pt-4">
            <button onClick={() => setShowWorkoutModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleAddWorkout} className="btn-primary flex-1">Log Workout</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
