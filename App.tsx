
import React, { useState, useCallback, useMemo } from 'react';
import { UserProfile, Task, TaskType } from './types';
import { INITIAL_USER, INITIAL_TASKS, REWARDS } from './constants';
import RPGHeader from './components/RPGHeader';
import FlowStateMonitor from './components/FlowStateMonitor';
import TaskCard from './components/TaskCard';
import RewardPanel from './components/RewardPanel';
import FloatingNav from './components/FloatingNav';
import CreateQuestModal from './components/CreateQuestModal';
import AuthOverlay from './components/AuthOverlay';
import { 
  Plus, Sparkles, History, Box, ShieldCheck, Zap, TrendingUp, Calendar as CalIcon, LayoutGrid, 
  Trophy, Users, BookOpen, Clock, Target, Rocket, Play, Coffee, Brain, Timer, ChevronRight
} from 'lucide-react';

type ViewType = 'Dashboard' | 'Quests' | 'Timeline' | 'Sets' | 'Profile' | 'Settings';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ViewType>('Dashboard');
  const [focusTime, setFocusTime] = useState(25 * 60); // 25 minutes pomodoro

  const handleToggleTask = useCallback((taskId: string) => {
    setTasks(prev => prev.map(task => {
      if (task.id === taskId) {
        const isNowCompleted = !task.completed;
        setUser(currUser => {
          let newXp = currUser.xp + (isNowCompleted ? task.xp : -task.xp);
          let newLevel = currUser.level;
          let maxXp = currUser.maxXp;
          if (newXp >= maxXp) {
            newLevel += 1;
            newXp -= maxXp;
            maxXp = Math.floor(maxXp * 1.2);
          } else if (newXp < 0) newXp = 0;
          return {
            ...currUser,
            xp: newXp,
            level: newLevel,
            maxXp: maxXp,
            energy: Math.max(0, currUser.energy - (isNowCompleted ? Math.floor(task.energyCost / 2) : -Math.floor(task.energyCost / 2)))
          };
        });
        return { ...task, completed: isNowCompleted };
      }
      return task;
    }));
  }, []);

  const handleAddQuest = (newTask: Omit<Task, 'id' | 'completed'>) => {
    const task: Task = { ...newTask, id: Date.now().toString(), completed: false };
    setTasks(prev => [task, ...prev]);
  };

  const matrixTasks = useMemo(() => {
    return {
      urgent: tasks.filter(t => t.type === TaskType.MAIN_QUEST),
      important: tasks.filter(t => t.type === TaskType.SIDE_QUEST),
      routine: tasks.filter(t => t.type === TaskType.DAILY_QUEST),
    };
  }, [tasks]);

  const renderDashboard = () => (
    <div className="space-y-12 animate-slide-up">
      {/* Priority Engine (Eisenhower Matrix) */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2.5 glass rounded-xl text-indigo-400 shadow-lg"><LayoutGrid size={24} /></div>
            <div>
              <h3 className="text-2xl font-orbitron font-bold text-white uppercase tracking-tight">Priority Engine</h3>
              <p className="text-white/40 text-xs">Strategic task allocation for maximum XP efficiency.</p>
            </div>
          </div>
          <div className="text-[10px] font-orbitron text-white/30 tracking-widest bg-white/5 px-4 py-2 rounded-xl border border-white/5">MATRIX MODE: ACTIVE</div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass p-8 rounded-[40px] border-rose-500/20 bg-rose-500/5 hover:border-rose-500/40 transition-all group">
            <div className="flex items-center justify-between mb-6">
              <h4 className="text-sm font-orbitron text-rose-400 flex items-center gap-2"><Rocket size={16}/> DO (URGENT)</h4>
              <span className="text-[10px] bg-rose-500/20 text-rose-400 px-2 py-1 rounded">CRITICAL</span>
            </div>
            <div className="space-y-3">
              {matrixTasks.urgent.length > 0 ? matrixTasks.urgent.map(t => (
                <div key={t.id} className="group/item flex items-center justify-between text-sm text-white/80 bg-black/20 p-4 rounded-2xl border border-white/10 hover:border-rose-500/30 transition-all cursor-pointer">
                  <span>{t.title}</span>
                  <ChevronRight size={14} className="text-rose-500/0 group-hover/item:text-rose-500 transition-all" />
                </div>
              )) : <div className="text-white/10 text-xs border border-dashed border-white/5 p-8 rounded-2xl text-center">No critical threats detected.</div>}
            </div>
          </div>

          <div className="glass p-8 rounded-[40px] border-amber-500/20 bg-amber-500/5 hover:border-amber-500/40 transition-all">
            <div className="flex items-center justify-between mb-6">
              <h4 className="text-sm font-orbitron text-amber-400 flex items-center gap-2"><Target size={16}/> SCHEDULE (IMPORTANT)</h4>
              <span className="text-[10px] bg-amber-500/20 text-amber-400 px-2 py-1 rounded">STRATEGIC</span>
            </div>
            <div className="space-y-3">
               {matrixTasks.important.length > 0 ? matrixTasks.important.map(t => (
                <div key={t.id} className="group/item flex items-center justify-between text-sm text-white/80 bg-black/20 p-4 rounded-2xl border border-white/10 hover:border-amber-500/30 transition-all cursor-pointer">
                  <span>{t.title}</span>
                  <ChevronRight size={14} className="text-amber-500/0 group-hover/item:text-amber-500 transition-all" />
                </div>
              )) : <div className="text-white/10 text-xs border border-dashed border-white/5 p-8 rounded-2xl text-center">Empty schedule. Planning required.</div>}
            </div>
          </div>
        </div>
      </section>

      {/* Focus Timer Mini-View */}
      <section className="glass p-10 rounded-[45px] border-white/5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 blur-[100px] -z-10 group-hover:bg-indigo-500/10 transition-all"></div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="space-y-4">
            <h3 className="text-2xl font-bold text-white flex items-center gap-3"><Brain size={24} className="text-indigo-400"/> Focus Protocol</h3>
            <p className="text-white/40 text-sm max-w-sm leading-relaxed">Engage deep work mode. Our algorithm suggests a 25-minute sprint based on your current 82% focus aura.</p>
            <div className="flex gap-4 pt-4">
              <button className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3.5 rounded-2xl font-orbitron font-bold text-xs uppercase tracking-widest shadow-xl shadow-indigo-500/20 active:scale-95 transition-all flex items-center gap-2">
                <Play size={16} fill="currentColor" /> Initiate Session
              </button>
              <button className="glass px-6 py-3.5 rounded-2xl font-orbitron font-bold text-xs uppercase tracking-widest text-white/40 hover:text-white transition-all">
                Customize
              </button>
            </div>
          </div>
          <div className="relative w-48 h-48 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-[8px] border-white/5"></div>
            <div className="absolute inset-0 rounded-full border-[8px] border-indigo-500 border-t-transparent animate-[spin_20s_linear_infinite]"></div>
            <div className="text-center">
              <p className="text-4xl font-orbitron font-bold text-white">25:00</p>
              <p className="text-[10px] font-orbitron text-indigo-400 uppercase tracking-widest mt-1">Ready</p>
            </div>
          </div>
        </div>
      </section>

      {/* Daily Quest List */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-white tracking-tight">Active Missions</h2>
            <p className="text-white/40 text-sm mt-1">Conquer your day through the RPG progression lens.</p>
          </div>
          <div className="flex items-center gap-2 bg-white/5 p-1 rounded-2xl border border-white/5">
            <button className="px-5 py-2 rounded-xl bg-white/5 text-xs font-bold text-white/60 font-orbitron tracking-widest">ALL</button>
            <button className="px-5 py-2 rounded-xl text-xs font-bold text-white/20 font-orbitron tracking-widest">ACTIVE</button>
            <button className="px-5 py-2 rounded-xl text-xs font-bold text-white/20 font-orbitron tracking-widest">COMPLETED</button>
          </div>
        </div>
        <div className="space-y-4">
          {tasks.map((task, idx) => (
            <TaskCard key={task.id} task={task} onToggle={handleToggleTask} />
          ))}
        </div>
      </section>
    </div>
  );

  const renderTimeline = () => (
    <div className="space-y-12 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-4xl font-bold text-white font-orbitron tracking-tight">Temporal Grid</h2>
          <p className="text-white/40 text-sm mt-1">Historical and future temporal nodes synchronized.</p>
        </div>
        <div className="flex items-center gap-2 glass p-1.5 rounded-2xl">
          <button className="glass-dark px-6 py-2 rounded-xl text-xs font-bold text-white uppercase tracking-widest font-orbitron">Daily</button>
          <button className="px-6 py-2 rounded-xl text-xs font-bold text-white/20 uppercase tracking-widest font-orbitron">Weekly</button>
          <button className="px-6 py-2 rounded-xl text-xs font-bold text-white/20 uppercase tracking-widest font-orbitron">Monthly</button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="glass p-6 rounded-[35px] border-white/5 text-center">
          <p className="text-indigo-400 font-orbitron text-[10px] uppercase mb-2">Longest Streak</p>
          <p className="text-3xl font-bold text-white">12 Days</p>
        </div>
        <div className="glass p-6 rounded-[35px] border-white/5 text-center">
          <p className="text-emerald-400 font-orbitron text-[10px] uppercase mb-2">Tasks Conquered</p>
          <p className="text-3xl font-bold text-white">1,482</p>
        </div>
        <div className="glass p-6 rounded-[35px] border-white/5 text-center">
          <p className="text-amber-400 font-orbitron text-[10px] uppercase mb-2">Avg. Focus Energy</p>
          <p className="text-3xl font-bold text-white">74%</p>
        </div>
      </div>

      <div className="relative pl-8 border-l-2 border-white/5 space-y-14 ml-4">
        {[
          { time: '07:30 AM', event: 'Morning Routine: Hydration & Sun', energy: 'Recovery', detail: '+10 Aura XP', status: 'PAST' },
          { time: '09:00 AM', event: 'Deep Work: KMU CRM Design', energy: 'Peak Flow', detail: 'Critical Objective', status: 'PAST' },
          { time: '12:00 PM', event: 'Nutrient Intake & Rest', energy: 'Recharge', detail: 'Low intensity', status: 'PRESENT' },
          { time: '02:30 PM', event: 'Client Video Conference', energy: 'Communication', detail: 'External Sync', status: 'FUTURE' },
          { time: '05:00 PM', event: 'Daily Review & XP Audit', energy: 'Strategic', detail: 'End of Shift', status: 'FUTURE' },
        ].map((item, i) => (
          <div key={i} className={`relative group transition-opacity duration-500 ${item.status === 'PAST' ? 'opacity-40' : 'opacity-100'}`}>
            <div className={`absolute -left-[45px] top-1 w-6 h-6 rounded-full bg-slate-950 border-4 flex items-center justify-center transition-all ${item.status === 'PRESENT' ? 'border-indigo-500 scale-125 shadow-[0_0_20px_rgba(99,102,241,0.5)]' : 'border-white/20'}`}>
              {item.status === 'PRESENT' && <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping"></div>}
            </div>
            <div className={`glass p-8 rounded-[40px] border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 group-hover:border-white/20 transition-all ${item.status === 'PRESENT' ? 'glow-purple scale-[1.02]' : ''}`}>
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 rounded-3xl bg-white/5 flex flex-col items-center justify-center border border-white/5 font-orbitron">
                   <span className="text-indigo-400 text-[10px]">{item.time.split(' ')[1]}</span>
                   <span className="text-white text-base font-bold">{item.time.split(' ')[0]}</span>
                </div>
                <div>
                  <h4 className="text-xl font-bold text-white mb-1">{item.event}</h4>
                  <p className="text-white/40 text-xs font-orbitron uppercase tracking-[0.2em]">{item.detail}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <span className={`px-4 py-1.5 rounded-xl border border-white/5 text-[10px] font-orbitron font-bold uppercase ${item.status === 'PRESENT' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' : 'bg-white/5 text-white/40'}`}>
                  {item.energy}
                </span>
                {item.status === 'PAST' && <ShieldCheck size={20} className="text-emerald-500/60" />}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderSets = () => (
    <div className="space-y-12 animate-slide-up">
      <div className="flex flex-col md:flex-row items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-4 mb-3">
             <div className="p-3 glass rounded-2xl text-purple-400 shadow-xl"><Box size={28}/></div>
             <h2 className="text-4xl font-bold text-white font-orbitron tracking-tight">Armory</h2>
          </div>
          <p className="text-white/40 text-base max-w-xl">Equip rare artifacts and character sets to modify your focus stats and XP gain multipliers.</p>
        </div>
        <div className="flex gap-3">
           <div className="glass px-6 py-3 rounded-2xl text-center">
              <p className="text-[10px] font-orbitron text-purple-400 uppercase tracking-widest mb-1">Total Power</p>
              <p className="text-xl font-bold text-white">4,820</p>
           </div>
           <div className="glass px-6 py-3 rounded-2xl text-center">
              <p className="text-[10px] font-orbitron text-indigo-400 uppercase tracking-widest mb-1">Rarity Bonus</p>
              <p className="text-xl font-bold text-white">+12%</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { name: 'Neural Link V1', rarity: 'Legendary', bonus: '+25% Deep Work Flow', icon: '🧠', equipped: true, level: 4 },
          { name: 'Solar Lens Gear', rarity: 'Epic', bonus: '+15% Energy Regen', icon: '🕶️', equipped: false, level: 2 },
          { name: 'Focus Crystal', rarity: 'Rare', bonus: '-10% Task Energy Cost', icon: '💎', equipped: false, level: 7 },
          { name: 'Architects Quill', rarity: 'Rare', bonus: '+5 XP for Side Quests', icon: '🖋️', equipped: true, level: 3 },
          { name: 'Void Cape', rarity: 'Common', bonus: 'Hidden Aura Mode', icon: '👘', equipped: false, level: 1 },
          { name: 'Coffee Elixir', rarity: 'Epic', bonus: 'Instantly Restore 50%', icon: '☕', equipped: false, level: 10 },
          { name: 'Cyber Desk', rarity: 'Relic', bonus: '+50% All Stats', icon: '🖥️', equipped: false, level: 0, locked: true },
          { name: 'Zen Stones', rarity: 'Rare', bonus: '+20% Recovery Speed', icon: '🪨', equipped: false, level: 1 },
        ].map((item, i) => (
          <div key={i} className={`glass p-8 rounded-[45px] border transition-all cursor-pointer relative group overflow-hidden ${item.equipped ? 'border-indigo-500/50 bg-indigo-500/10' : 'border-white/5 hover:border-white/20'} ${item.locked ? 'opacity-30 blur-[2px] pointer-events-none' : ''}`}>
            {item.equipped && <div className="absolute top-4 right-4 text-[9px] font-orbitron bg-indigo-500 text-white px-2 py-0.5 rounded uppercase font-bold tracking-widest">Equipped</div>}
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-500/10 blur-3xl group-hover:bg-indigo-500/20 transition-all"></div>
            
            <div className="text-5xl mb-6 flex items-center justify-center bg-white/5 w-20 h-20 rounded-[25px] shadow-inner group-hover:scale-110 transition-transform">
              {item.locked ? '🔒' : item.icon}
            </div>
            
            <h3 className="text-white font-bold text-lg mb-1">{item.name}</h3>
            <p className={`text-[10px] font-orbitron uppercase tracking-[0.2em] mb-4 ${item.rarity === 'Legendary' ? 'text-amber-400' : item.rarity === 'Epic' ? 'text-purple-400' : 'text-indigo-400'}`}>{item.rarity}</p>
            
            <div className="space-y-4">
               <div className="flex justify-between items-center text-[10px] font-medium uppercase text-white/30">
                 <span>Stat Bonus</span>
                 <span className="text-white font-bold">{item.bonus}</span>
               </div>
               <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500/40 rounded-full" style={{ width: `${item.level * 10}%` }}></div>
               </div>
               <div className="flex justify-between text-[9px] font-orbitron uppercase text-white/20">
                 <span>Level {item.level}</span>
                 <span>Tier {Math.ceil(item.level / 3)}</span>
               </div>
            </div>
            
            {!item.equipped && !item.locked && (
              <button className="w-full mt-6 py-2.5 rounded-xl border border-white/10 text-white/40 text-[10px] font-bold font-orbitron uppercase tracking-widest hover:bg-white/10 hover:text-white transition-all">Equip Artifact</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const renderProfile = () => (
    <div className="space-y-12 animate-slide-up">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="glass p-10 rounded-[50px] md:col-span-1 flex flex-col items-center text-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-indigo-500/10 pointer-events-none"></div>
          <div className="relative mb-8">
            <div className="w-40 h-40 rounded-[45px] bg-gradient-to-br from-orange-500 to-amber-500 p-1.5 shadow-2xl group-hover:rotate-3 transition-transform">
              <img src="https://picsum.photos/id/64/400/400" className="w-full h-full object-cover rounded-[38px]" />
            </div>
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-white text-slate-900 px-6 py-1.5 rounded-2xl font-orbitron font-bold text-xs shadow-xl uppercase tracking-widest whitespace-nowrap">
               LVL {user.level} MASTER
            </div>
          </div>
          
          <h3 className="text-3xl font-bold text-white mb-2">{user.name}</h3>
          <p className="text-indigo-400 text-xs font-orbitron uppercase tracking-[0.3em] mb-10">Architect of Systems</p>
          
          <div className="grid grid-cols-2 gap-8 w-full">
            <div className="glass-dark p-4 rounded-3xl border-white/5">
              <p className="text-white font-bold text-2xl font-orbitron tracking-tight">142</p>
              <p className="text-white/30 text-[9px] uppercase font-orbitron tracking-widest mt-1">Quests</p>
            </div>
            <div className="glass-dark p-4 rounded-3xl border-white/5">
              <p className="text-white font-bold text-2xl font-orbitron tracking-tight">7</p>
              <p className="text-white/30 text-[9px] uppercase font-orbitron tracking-widest mt-1">Streak</p>
            </div>
          </div>

          <button className="w-full mt-10 py-4 rounded-2xl border border-white/10 text-white font-orbitron font-bold text-xs uppercase tracking-widest hover:bg-white/5 transition-all active:scale-95">Edit Identity Profile</button>
        </div>

        <div className="md:col-span-2 space-y-8">
          <div className="glass p-10 rounded-[50px] h-full flex flex-col">
            <div className="flex items-center justify-between mb-10">
              <h4 className="text-lg font-orbitron font-bold text-white uppercase tracking-widest flex items-center gap-3">
                <Trophy size={20} className="text-amber-400"/> Hall of Valor
              </h4>
              <span className="text-[10px] text-white/30 font-orbitron uppercase">12 / 64 UNLOCKED</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 flex-1">
              {[
                { label: 'Early Bird', desc: 'Sync before 06:00 AM', rarity: 'RARE', icon: '🌅' },
                { label: 'Deep Thinker', desc: '3+ Hour Focus Session', rarity: 'EPIC', icon: '🧠' },
                { label: 'Architect Sync', desc: '50 Main Quests Done', rarity: 'LEGENDARY', icon: '🏛️' },
                { label: 'Unstoppable', desc: '30 Day Streak', rarity: 'MYTHIC', icon: '🔥', locked: true },
                { label: 'Automator', desc: 'Complete 100 Routine Tasks', rarity: 'COMMON', icon: '🤖' },
                { label: 'Zen Master', desc: '7 Days of High Recovery', rarity: 'EPIC', icon: '🧘', locked: true },
              ].map(badge => (
                <div key={badge.label} className={`flex items-center gap-5 glass-dark p-5 rounded-[30px] border border-white/5 transition-all hover:border-white/20 ${badge.locked ? 'opacity-20 grayscale' : 'hover:scale-105 group'}`}>
                  <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center text-3xl shadow-inner group-hover:rotate-12 transition-transform">
                    {badge.locked ? '🔒' : badge.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-white font-bold text-sm">{badge.label}</span>
                      <span className={`text-[8px] font-orbitron font-bold px-1.5 py-0.5 rounded-md ${badge.rarity === 'LEGENDARY' ? 'bg-amber-400/20 text-amber-400' : 'bg-indigo-400/20 text-indigo-400'}`}>
                        {badge.rarity}
                      </span>
                    </div>
                    <p className="text-white/30 text-[10px]">{badge.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {/* Social / World Dashboard */}
      <section className="glass p-12 rounded-[50px] border-white/5 relative overflow-hidden">
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-blue-500/5 blur-[100px] -z-10"></div>
        <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6">
          <div className="flex items-center gap-4">
             <div className="p-3 bg-blue-500/20 rounded-2xl text-blue-400 shadow-xl"><Users size={24}/></div>
             <div>
               <h3 className="text-2xl font-orbitron font-bold text-white uppercase tracking-tight">World Leaderboard</h3>
               <p className="text-white/40 text-xs">Architect rankings within your sector (Europe North).</p>
             </div>
          </div>
          <div className="flex gap-4">
            <div className="px-6 py-2 glass rounded-xl text-xs font-bold font-orbitron text-indigo-400 uppercase tracking-widest border border-indigo-500/20">Global</div>
            <div className="px-6 py-2 rounded-xl text-xs font-bold font-orbitron text-white/20 uppercase tracking-widest">Regional</div>
          </div>
        </div>

        <div className="space-y-4">
          {[
            { rank: 1, name: 'Seda_89', level: 45, score: '124,200', aura: 'Solar Flare' },
            { rank: 2, name: 'Architect_Yakup', level: 12, score: '82,450', aura: 'Obsidian', self: true },
            { rank: 3, name: 'DevMert', level: 31, score: '71,120', aura: 'Neon Void' },
            { rank: 4, name: 'Elena_X', level: 28, score: '64,900', aura: 'Forest Mist' },
            { rank: 5, name: 'CryptoKnight', level: 19, score: '52,100', aura: 'Digital Gold' },
          ].map((row) => (
            <div key={row.name} className={`flex flex-col sm:flex-row items-center justify-between p-6 rounded-[30px] border transition-all ${row.self ? 'bg-indigo-600/10 border-indigo-500/30 glow-purple z-10' : 'bg-black/20 border-white/5 hover:border-white/10'}`}>
              <div className="flex items-center gap-8 mb-4 sm:mb-0">
                <span className={`text-2xl font-orbitron font-bold ${row.rank === 1 ? 'text-amber-400' : row.rank === 2 ? 'text-slate-300' : row.rank === 3 ? 'text-amber-700' : 'text-white/20'}`}>#0{row.rank}</span>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-xl">👤</div>
                  <div>
                    <span className="text-white font-bold text-lg">{row.name} {row.self && '(You)'}</span>
                    <p className="text-[10px] text-indigo-400 font-orbitron uppercase tracking-widest">{row.aura} Aura Active</p>
                  </div>
                </div>
              </div>
              <div className="flex gap-12 text-xs font-orbitron uppercase items-center">
                <div className="text-right">
                  <p className="text-white/20 text-[9px] mb-1">Rank Level</p>
                  <p className="text-white font-bold">LVL {row.level}</p>
                </div>
                <div className="text-right">
                  <p className="text-indigo-400/40 text-[9px] mb-1">Total Experience</p>
                  <p className="text-indigo-400 font-bold">{row.score} XP</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-12 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-4xl font-bold text-white font-orbitron tracking-tight">System Core</h2>
          <p className="text-white/40 text-sm mt-1">Configure your interface and neural sync parameters.</p>
        </div>
        <button onClick={() => setIsLoggedIn(false)} className="px-10 py-3.5 rounded-2xl bg-rose-500/10 text-rose-500 text-xs font-bold uppercase tracking-[0.2em] font-orbitron border border-rose-500/30 hover:bg-rose-500/20 active:scale-95 transition-all shadow-xl shadow-rose-900/20">Disconnect Neural Link</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="glass p-10 rounded-[50px] space-y-10 border-white/5">
          <h4 className="text-xl text-white font-bold flex items-center gap-3 font-orbitron uppercase tracking-widest"><Sparkles size={20} className="text-indigo-400"/> Interface Aura</h4>
          <div className="space-y-6">
            {[
              { label: 'Theme Architecture', value: 'Cyber-Neon Blue', desc: 'Main interface visual palette' },
              { label: 'Glow Multiplier', value: 'High (1.4x)', desc: 'Intensity of aura neon effects' },
              { label: 'Dynamic Background', value: 'On', desc: 'Aurora movements based on bio-data' },
              { label: 'Micro-Interactions', value: 'Feedback Active', desc: 'Vibration and visual bounce' },
            ].map(s => (
              <div key={s.label} className="group flex items-center justify-between p-6 rounded-3xl bg-white/5 border border-white/5 hover:border-white/20 transition-all cursor-pointer">
                <div>
                  <p className="text-white font-bold text-sm mb-1">{s.label}</p>
                  <p className="text-white/30 text-[10px] leading-tight">{s.desc}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-indigo-400 font-orbitron text-[10px] font-bold uppercase tracking-widest">{s.value}</span>
                  <div className="w-10 h-6 bg-indigo-500 rounded-full relative"><div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-lg" /></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass p-10 rounded-[50px] space-y-10 border-white/5">
          <h4 className="text-xl text-white font-bold flex items-center gap-3 font-orbitron uppercase tracking-widest"><CalIcon size={20} className="text-amber-400"/> Neural Integrations</h4>
          <div className="space-y-6">
            {[
              { label: 'Google Calendar Node', status: 'Connected', icon: '🗓️' },
              { label: 'Outlook Sync Bridge', status: 'Syncing...', icon: '📧' },
              { label: 'Apple Health Aura', status: 'Authorized', icon: '❤️' },
              { label: 'Focus Meta-Analytics', status: 'Enabled', icon: '📊' },
            ].map(s => (
              <div key={s.label} className="group flex items-center justify-between p-6 rounded-3xl bg-white/5 border border-white/5 hover:border-white/20 transition-all cursor-pointer">
                <div className="flex items-center gap-5">
                   <div className="w-12 h-12 rounded-2xl bg-black/20 flex items-center justify-center text-2xl">{s.icon}</div>
                   <div>
                     <p className="text-white font-bold text-sm mb-1">{s.label}</p>
                     <p className={`text-[10px] font-orbitron font-bold uppercase tracking-widest ${s.status === 'Connected' ? 'text-emerald-400' : 'text-indigo-400'}`}>{s.status}</p>
                   </div>
                </div>
                <button className="text-[10px] font-bold text-white/20 hover:text-white uppercase tracking-widest border border-white/5 px-4 py-2 rounded-xl hover:bg-white/10 transition-all">Config</button>
              </div>
            ))}
          </div>
          
          <div className="p-8 rounded-[35px] bg-indigo-500/10 border border-indigo-500/20 text-center space-y-4">
             <p className="text-indigo-400 font-bold font-orbitron text-xs uppercase tracking-[0.2em]">Neural Version 4.2.0-STABLE</p>
             <p className="text-white/40 text-[10px] leading-relaxed">Advanced bi-directional sync enabled. Your data is encrypted with SHA-512 and stored locally on your primary device.</p>
          </div>
        </div>
      </div>
    </div>
  );

  if (!isLoggedIn) {
    return <AuthOverlay onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <div className="min-h-screen text-slate-200 pb-48 selection:bg-indigo-500/30">
      <div className="max-w-[1500px] mx-auto px-6 lg:px-12 py-12">
        <RPGHeader user={user} onLogout={() => setIsLoggedIn(false)} />

        <div className="grid grid-cols-12 gap-12 mt-10">
          {/* Sidebar Section */}
          <div className="col-span-12 lg:col-span-4 space-y-10">
            <div className="sticky top-12 space-y-10 flex flex-col h-[calc(100vh-280px)]">
              <div className="shrink-0 transition-transform hover:scale-[1.01]">
                <FlowStateMonitor energy={user.energy} />
              </div>
              <div className="flex-1 min-h-0 overflow-hidden shadow-2xl">
                <RewardPanel rewards={REWARDS} />
              </div>
              {/* Secondary Widget: Bio-Insight */}
              <div className="glass p-8 rounded-[45px] border-white/5 relative group cursor-help overflow-hidden transition-all hover:bg-white/[0.05]">
                <div className="absolute top-0 left-0 w-2 h-full bg-indigo-500/40 group-hover:bg-indigo-500 transition-all"></div>
                <h4 className="text-[11px] font-orbitron font-bold text-indigo-400 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                  <Brain size={16}/> Neural Insight
                </h4>
                <p className="text-sm text-white/70 leading-relaxed font-medium">
                  "Peak cognitive flow detected. The <span className="text-indigo-400 font-bold">Main Quest</span> 'Deep Work: KMU CRM Design' will yield +50 bonus XP if initiated in the next 15 minutes."
                </p>
                <div className="mt-4 flex items-center gap-2 text-[10px] text-white/30 font-orbitron uppercase tracking-widest group-hover:text-indigo-400/60 transition-colors">
                   <span>Analyze Full Bio-Data</span>
                   <ChevronRight size={12} />
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Section */}
          <div className="col-span-12 lg:col-span-8">
            <div className="min-h-[800px]">
              {activeTab === 'Dashboard' && renderDashboard()}
              {activeTab === 'Quests' && renderDashboard()}
              {activeTab === 'Timeline' && renderTimeline()}
              {activeTab === 'Sets' && renderSets()}
              {activeTab === 'Profile' && renderProfile()}
              {activeTab === 'Settings' && renderSettings()}
            </div>
          </div>
        </div>
      </div>

      <FloatingNav activeTab={activeTab} onTabChange={(tab) => setActiveTab(tab as ViewType)} />

      {isModalOpen && (
        <CreateQuestModal 
          onClose={() => setIsModalOpen(false)} 
          onAdd={handleAddQuest} 
        />
      )}
    </div>
  );
};

export default App;
