import React, { useState, useEffect, useRef } from 'react';
import { Clock, BarChart3, Calendar, Settings, Play, Pause, RotateCcw, Award } from 'lucide-react';

const StudyPetApp = () => {
  // 导航状态
  const [currentPage, setCurrentPage] = useState('timer');
  
  // 番茄钟状态
  const [timerMinutes, setTimerMinutes] = useState(25);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [pomodoroCount, setPomodoroCount] = useState(0);
  
  // 宠物状态
  const [petLevel, setPetLevel] = useState(1);
  const [petExp, setPetExp] = useState(0);
  const [petMood, setPetMood] = useState('happy');
  
  // 统计数据
  const [todayStudyTime, setTodayStudyTime] = useState(0);
  const [weekStudyTime, setWeekStudyTime] = useState([0, 0, 0, 0, 0, 0, 0]);
  const [checkInDays, setCheckInDays] = useState(0);
  const [lastCheckIn, setLastCheckIn] = useState(null);
  
  // 设置
  const [workDuration, setWorkDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);
  
  const intervalRef = useRef(null);
  
  // 加载本地数据
  useEffect(() => {
    const savedData = {
      petLevel: parseInt(localStorage.getItem('petLevel') || '1'),
      petExp: parseInt(localStorage.getItem('petExp') || '0'),
      todayStudyTime: parseInt(localStorage.getItem('todayStudyTime') || '0'),
      checkInDays: parseInt(localStorage.getItem('checkInDays') || '0'),
      lastCheckIn: localStorage.getItem('lastCheckIn'),
      weekStudyTime: JSON.parse(localStorage.getItem('weekStudyTime') || '[0,0,0,0,0,0,0]'),
      pomodoroCount: parseInt(localStorage.getItem('pomodoroCount') || '0')
    };
    
    setPetLevel(savedData.petLevel);
    setPetExp(savedData.petExp);
    setTodayStudyTime(savedData.todayStudyTime);
    setCheckInDays(savedData.checkInDays);
    setLastCheckIn(savedData.lastCheckIn);
    setWeekStudyTime(savedData.weekStudyTime);
    setPomodoroCount(savedData.pomodoroCount);
  }, []);
  
  // 保存数据
  const saveData = () => {
    localStorage.setItem('petLevel', petLevel.toString());
    localStorage.setItem('petExp', petExp.toString());
    localStorage.setItem('todayStudyTime', todayStudyTime.toString());
    localStorage.setItem('checkInDays', checkInDays.toString());
    localStorage.setItem('lastCheckIn', lastCheckIn || '');
    localStorage.setItem('weekStudyTime', JSON.stringify(weekStudyTime));
    localStorage.setItem('pomodoroCount', pomodoroCount.toString());
  };
  
  useEffect(() => {
    saveData();
  }, [petLevel, petExp, todayStudyTime, checkInDays, lastCheckIn, weekStudyTime, pomodoroCount]);
  
  // 计时器逻辑
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        if (timerSeconds === 0) {
          if (timerMinutes === 0) {
            // 计时结束
            handleTimerComplete();
          } else {
            setTimerMinutes(timerMinutes - 1);
            setTimerSeconds(59);
          }
        } else {
          setTimerSeconds(timerSeconds - 1);
        }
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timerMinutes, timerSeconds]);
  
  const handleTimerComplete = () => {
    setIsRunning(false);
    
    if (!isBreak) {
      // 完成一个番茄钟
      const newCount = pomodoroCount + 1;
      setPomodoroCount(newCount);
      
      // 增加学习时长
      const studyMinutes = workDuration;
      setTodayStudyTime(todayStudyTime + studyMinutes);
      
      // 更新本周数据
      const today = new Date().getDay();
      const newWeekData = [...weekStudyTime];
      newWeekData[today] += studyMinutes;
      setWeekStudyTime(newWeekData);
      
      // 宠物获得经验
      addPetExp(10);
      setPetMood('celebration');
      
      // 切换到休息
      setIsBreak(true);
      setTimerMinutes(breakDuration);
      setTimerSeconds(0);
      
      alert('🎉 太棒了！完成一个番茄钟，休息一下吧~');
    } else {
      // 休息结束
      setIsBreak(false);
      setTimerMinutes(workDuration);
      setTimerSeconds(0);
      setPetMood('happy');
      
      alert('⏰ 休息结束，继续加油！');
    }
  };
  
  const startTimer = () => {
    setIsRunning(true);
    setPetMood('studying');
  };
  
  const pauseTimer = () => {
    setIsRunning(false);
    setPetMood('happy');
  };
  
  const resetTimer = () => {
    setIsRunning(false);
    setIsBreak(false);
    setTimerMinutes(workDuration);
    setTimerSeconds(0);
    setPetMood('happy');
  };
  
  // 宠物升级系统
  const addPetExp = (exp) => {
    const newExp = petExp + exp;
    const expNeeded = petLevel * 50;
    
    if (newExp >= expNeeded) {
      setPetLevel(petLevel + 1);
      setPetExp(newExp - expNeeded);
      alert(`🎊 恭喜！你的宠物升到了 Lv.${petLevel + 1}！`);
    } else {
      setPetExp(newExp);
    }
  };
  
  // 打卡功能
  const handleCheckIn = () => {
    const today = new Date().toDateString();
    
    if (lastCheckIn === today) {
      alert('今天已经打卡过了哦~');
      return;
    }
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toDateString();
    
    if (lastCheckIn === yesterdayStr) {
      // 连续打卡
      setCheckInDays(checkInDays + 1);
    } else if (lastCheckIn === null) {
      // 第一次打卡
      setCheckInDays(1);
    } else {
      // 断签了
      setCheckInDays(1);
    }
    
    setLastCheckIn(today);
    addPetExp(5);
    setPetMood('celebration');
    
    setTimeout(() => setPetMood('happy'), 2000);
    
    alert(`✅ 打卡成功！已连续打卡 ${checkInDays + 1} 天！`);
  };
  
  // 宠物表情
  const getPetEmoji = () => {
    if (petMood === 'studying') return '📚';
    if (petMood === 'celebration') return '🎉';
    if (petMood === 'tired') return '😴';
    return '😊';
  };
  
  // 获取宠物形象（根据等级变化）
  const getPetImage = () => {
    if (petLevel >= 20) return '🦁'; // 狮子
    if (petLevel >= 15) return '🐯'; // 老虎
    if (petLevel >= 10) return '🐶'; // 狗
    if (petLevel >= 5) return '🐱'; // 猫
    return '🐣'; // 小鸡
  };
  
  // 页面内容
  const renderPage = () => {
    switch (currentPage) {
      case 'timer':
        return (
          <div className="flex-1 flex flex-col items-center justify-center p-8">
            {/* 宠物显示 */}
            <div className="mb-8 text-center">
              <div className="relative inline-block">
                <div className="text-9xl mb-4 animate-bounce">{getPetImage()}</div>
                <div className="absolute -top-2 -right-2 text-4xl">{getPetEmoji()}</div>
              </div>
              <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl px-6 py-3 inline-block">
                <p className="text-gray-700 font-bold text-lg">
                  {petMood === 'studying' ? '主人加油，我陪你！' : 
                   petMood === 'celebration' ? '太棒啦！继续保持~' :
                   '点击开始，一起学习吧！'}
                </p>
              </div>
            </div>
            
            {/* 计时器 */}
            <div className="bg-white rounded-3xl shadow-2xl p-12 border-4 border-dashed border-blue-300 mb-6">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-black text-gray-600 mb-2">
                  {isBreak ? '🌸 休息时间' : '📖 专注学习'}
                </h2>
              </div>
              
              <div className="text-8xl font-black text-center mb-8 font-mono">
                <span className={isRunning ? 'text-blue-500' : 'text-gray-400'}>
                  {String(timerMinutes).padStart(2, '0')}:{String(timerSeconds).padStart(2, '0')}
                </span>
              </div>
              
              <div className="flex justify-center gap-4">
                {!isRunning ? (
                  <button
                    onClick={startTimer}
                    className="bg-gradient-to-r from-green-400 to-emerald-500 text-white px-8 py-4 rounded-2xl font-bold text-lg shadow-lg hover:scale-105 transform transition-all flex items-center gap-2"
                  >
                    <Play size={24} /> 开始
                  </button>
                ) : (
                  <button
                    onClick={pauseTimer}
                    className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-8 py-4 rounded-2xl font-bold text-lg shadow-lg hover:scale-105 transform transition-all flex items-center gap-2"
                  >
                    <Pause size={24} /> 暂停
                  </button>
                )}
                
                <button
                  onClick={resetTimer}
                  className="bg-gradient-to-r from-gray-400 to-gray-500 text-white px-8 py-4 rounded-2xl font-bold text-lg shadow-lg hover:scale-105 transform transition-all flex items-center gap-2"
                >
                  <RotateCcw size={24} /> 重置
                </button>
              </div>
            </div>
            
            {/* 今日统计 */}
            <div className="grid grid-cols-3 gap-4 w-full max-w-2xl">
              <div className="bg-gradient-to-br from-blue-100 to-cyan-100 rounded-2xl p-4 text-center border-2 border-blue-200">
                <div className="text-3xl font-black text-blue-600">{pomodoroCount}</div>
                <div className="text-sm text-gray-600 font-bold">完成番茄钟</div>
              </div>
              <div className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl p-4 text-center border-2 border-purple-200">
                <div className="text-3xl font-black text-purple-600">{todayStudyTime}</div>
                <div className="text-sm text-gray-600 font-bold">今日学习(分钟)</div>
              </div>
              <div className="bg-gradient-to-br from-green-100 to-emerald-100 rounded-2xl p-4 text-center border-2 border-green-200">
                <div className="text-3xl font-black text-green-600">{checkInDays}</div>
                <div className="text-sm text-gray-600 font-bold">连续打卡(天)</div>
              </div>
            </div>
          </div>
        );
        
      case 'stats':
        return (
          <div className="flex-1 p-8 overflow-y-auto">
            <h2 className="text-3xl font-black text-gray-800 mb-6 flex items-center gap-2">
              <BarChart3 size={32} /> 学习统计
            </h2>
            
            {/* 本周学习时长 */}
            <div className="bg-white rounded-3xl shadow-xl p-6 border-4 border-dashed border-purple-300 mb-6">
              <h3 className="text-xl font-black text-gray-700 mb-4">本周学习时长</h3>
              <div className="flex items-end justify-between gap-2 h-64">
                {['周日', '周一', '周二', '周三', '周四', '周五', '周六'].map((day, index) => {
                  const maxTime = Math.max(...weekStudyTime, 1);
                  const height = (weekStudyTime[index] / maxTime) * 100;
                  
                  return (
                    <div key={day} className="flex-1 flex flex-col items-center">
                      <div className="w-full bg-gradient-to-t from-blue-400 to-purple-400 rounded-t-lg transition-all" 
                           style={{ height: `${height}%`, minHeight: '20px' }}>
                      </div>
                      <div className="text-2xl font-black text-gray-600 mt-2">{weekStudyTime[index]}</div>
                      <div className="text-xs text-gray-500 font-bold mt-1">{day}</div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            {/* 总体统计 */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-gradient-to-br from-yellow-100 to-orange-100 rounded-3xl p-6 border-4 border-yellow-200">
                <div className="text-5xl mb-2">🏆</div>
                <h3 className="text-xl font-black text-gray-700 mb-2">总番茄钟数</h3>
                <div className="text-4xl font-black text-orange-600">{pomodoroCount}</div>
              </div>
              
              <div className="bg-gradient-to-br from-pink-100 to-rose-100 rounded-3xl p-6 border-4 border-pink-200">
                <div className="text-5xl mb-2">⏱️</div>
                <h3 className="text-xl font-black text-gray-700 mb-2">总学习时长</h3>
                <div className="text-4xl font-black text-rose-600">{weekStudyTime.reduce((a, b) => a + b, 0)} 分钟</div>
              </div>
            </div>
          </div>
        );
        
      case 'checkin':
        return (
          <div className="flex-1 p-8 flex flex-col items-center justify-center">
            <div className="bg-white rounded-3xl shadow-2xl p-12 border-4 border-dashed border-green-300 text-center max-w-md">
              <div className="text-8xl mb-6">✅</div>
              <h2 className="text-3xl font-black text-gray-800 mb-4">每日打卡</h2>
              
              <div className="bg-gradient-to-r from-green-100 to-emerald-100 rounded-2xl p-6 mb-6 border-2 border-green-200">
                <div className="text-6xl font-black text-green-600 mb-2">{checkInDays}</div>
                <div className="text-lg font-bold text-gray-600">连续打卡天数</div>
              </div>
              
              <button
                onClick={handleCheckIn}
                className="bg-gradient-to-r from-green-400 to-emerald-500 text-white px-12 py-6 rounded-3xl font-black text-2xl shadow-2xl hover:scale-105 transform transition-all w-full"
              >
                今日打卡
              </button>
              
              {lastCheckIn && (
                <p className="text-gray-500 mt-4 font-medium">
                  上次打卡：{lastCheckIn}
                </p>
              )}
            </div>
          </div>
        );
        
      case 'settings':
        return (
          <div className="flex-1 p-8 overflow-y-auto">
            <h2 className="text-3xl font-black text-gray-800 mb-6 flex items-center gap-2">
              <Settings size={32} /> 设置
            </h2>
            
            <div className="bg-white rounded-3xl shadow-xl p-8 border-4 border-dashed border-blue-300 max-w-2xl">
              <div className="mb-8">
                <label className="block text-lg font-bold text-gray-700 mb-3">
                  专注时长（分钟）
                </label>
                <input
                  type="number"
                  value={workDuration}
                  onChange={(e) => setWorkDuration(parseInt(e.target.value) || 25)}
                  className="w-full px-6 py-4 rounded-2xl border-4 border-blue-200 text-2xl font-bold text-center focus:outline-none focus:ring-4 focus:ring-blue-300"
                  min="1"
                  max="60"
                />
              </div>
              
              <div className="mb-8">
                <label className="block text-lg font-bold text-gray-700 mb-3">
                  休息时长（分钟）
                </label>
                <input
                  type="number"
                  value={breakDuration}
                  onChange={(e) => setBreakDuration(parseInt(e.target.value) || 5)}
                  className="w-full px-6 py-4 rounded-2xl border-4 border-green-200 text-2xl font-bold text-center focus:outline-none focus:ring-4 focus:ring-green-300"
                  min="1"
                  max="30"
                />
              </div>
              
              <button
                onClick={() => {
                  resetTimer();
                  alert('设置已保存！');
                }}
                className="bg-gradient-to-r from-blue-400 to-purple-500 text-white px-8 py-4 rounded-2xl font-bold text-lg shadow-lg hover:scale-105 transform transition-all w-full"
              >
                保存设置
              </button>
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-pink-50 to-blue-50 flex flex-col">
      {/* 顶部栏 */}
      <div className="bg-white shadow-lg border-b-4 border-pink-200 p-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="text-5xl">{getPetImage()}</div>
            <div>
              <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-600">
                学习宠物
              </h1>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-gray-600">Lv.{petLevel}</span>
                <div className="w-32 h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-yellow-400 to-orange-400 transition-all"
                    style={{ width: `${(petExp / (petLevel * 50)) * 100}%` }}
                  ></div>
                </div>
                <span className="text-xs text-gray-500 font-medium">{petExp}/{petLevel * 50}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* 主内容 */}
      <div className="flex-1 flex">
        {renderPage()}
      </div>
      
      {/* 底部导航 */}
      <div className="bg-white shadow-lg border-t-4 border-purple-200">
        <div className="max-w-6xl mx-auto flex">
          <button
            onClick={() => setCurrentPage('timer')}
            className={`flex-1 py-6 flex flex-col items-center gap-2 font-bold transition-all ${
              currentPage === 'timer' 
                ? 'bg-gradient-to-t from-blue-100 to-transparent text-blue-600' 
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <Clock size={28} />
            <span>番茄钟</span>
          </button>
          
          <button
            onClick={() => setCurrentPage('stats')}
            className={`flex-1 py-6 flex flex-col items-center gap-2 font-bold transition-all ${
              currentPage === 'stats' 
                ? 'bg-gradient-to-t from-purple-100 to-transparent text-purple-600' 
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <BarChart3 size={28} />
            <span>统计</span>
          </button>
          
          <button
            onClick={() => setCurrentPage('checkin')}
            className={`flex-1 py-6 flex flex-col items-center gap-2 font-bold transition-all ${
              currentPage === 'checkin' 
                ? 'bg-gradient-to-t from-green-100 to-transparent text-green-600' 
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <Calendar size={28} />
            <span>打卡</span>
          </button>
          
          <button
            onClick={() => setCurrentPage('settings')}
            className={`flex-1 py-6 flex flex-col items-center gap-2 font-bold transition-all ${
              currentPage === 'settings' 
                ? 'bg-gradient-to-t from-pink-100 to-transparent text-pink-600' 
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <Settings size={28} />
            <span>设置</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudyPetApp;